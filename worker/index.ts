interface D1Result<T=Record<string, unknown>> { results:T[]; success:boolean; meta?:{changes?:number}; }
interface D1Prepared { bind(...values:unknown[]):D1Prepared; first<T=Record<string,unknown>>():Promise<T|null>; all<T=Record<string,unknown>>():Promise<D1Result<T>>; run():Promise<D1Result>; }
interface D1Database { prepare(sql:string):D1Prepared; batch<T=unknown>(stmts:D1Prepared[]):Promise<D1Result<T>[]>; }
interface Env { ASSETS?:{fetch(request:Request):Promise<Response>}; DB?:D1Database; JWT_SECRET?:string; ADMIN_SETUP_KEY?:string; }
type User={id:string;name:string;email:string;mobile:string|null;role:"admin"|"operator"|"staff";status:"active"|"pending"|"suspended"};
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});
const fail=(message:string,status=400)=>json({ok:false,error:message},status);
const id=()=>crypto.randomUUID();
const enc=new TextEncoder();
const b64=(b:ArrayBuffer)=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
const unb64=(s:string)=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
async function passwordHash(password:string,salt?:Uint8Array){const s=salt??crypto.getRandomValues(new Uint8Array(16));const key=await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:s,iterations:210000,hash:"SHA-256"},key,256);return {salt:b64(s.buffer),hash:b64(bits)};}
async function sign(payload:Record<string,unknown>,secret:string){const head=b64(enc.encode(JSON.stringify({alg:"HS256",typ:"JWT"})).buffer);const body=b64(enc.encode(JSON.stringify(payload)).buffer);const data=head+"."+body;const key=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);const sig=await crypto.subtle.sign("HMAC",key,enc.encode(data));return data+"."+b64(sig);}
async function verify(token:string,secret:string){try{const [h,p,s]=token.split(".");if(!h||!p||!s)return null;const key=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["verify"]);const valid=await crypto.subtle.verify("HMAC",key,unb64(s),enc.encode(h+"."+p));if(!valid)return null;const payload=JSON.parse(new TextDecoder().decode(unb64(p)));if(payload.exp<Date.now()/1000)return null;return payload as {sub:string;exp:number};}catch{return null;}}
async function auth(req:Request,env:Env){const token=(req.headers.get("authorization")||"").replace(/^Bearer\s+/i,"");if(!token||!env.JWT_SECRET)return null;const p=await verify(token,env.JWT_SECRET);if(!p)return null;return await env.DB!.prepare("SELECT id,name,email,mobile,role,status FROM users WHERE id=?").bind(p.sub).first<User>();}
const clean=(v:unknown,max=160)=>typeof v==="string"?v.trim().slice(0,max):"";
async function route(req:Request,env:Env):Promise<Response>{
 if(!env.DB)return fail("Database is not connected yet. Create the Cloudflare D1 database and bind it as DB.",503);
 const u=new URL(req.url),path=u.pathname.replace(/^\/api\/v1\/?/,"/"),method=req.method;
 if(method==="GET"&&path==="/health")return json({ok:true,service:"VLE SmartDesk API",database:"connected",authentication:env.JWT_SECRET&&env.JWT_SECRET.length>=32?"configured":"needs_secret",version:1});
 if(!env.JWT_SECRET||env.JWT_SECRET.length<32)return fail("JWT_SECRET is not configured. Add a strong Worker secret before enabling accounts.",503);
 if(method==="POST"&&path==="/auth/register"){
  const body=await req.json().catch(()=>null) as any;if(!body)return fail("Invalid JSON.");
  const name=clean(body.name,80),email=clean(body.email,160).toLowerCase(),mobile=clean(body.mobile,16),password=typeof body.password==="string"?body.password:"";
  if(name.length<2||!/^\S+@\S+\.\S+$/.test(email)||password.length<10||password.length>128)return fail("Enter a valid name and email. Password must be 10–128 characters.");
  if(mobile&&!/^\+?[0-9]{10,15}$/.test(mobile))return fail("Enter a valid mobile number.");
  const exists=await env.DB.prepare("SELECT id FROM users WHERE email=?").bind(email).first();if(exists)return fail("An account with this email already exists.",409);
  const idv=id(),ph=await passwordHash(password);
  const now=new Date().toISOString(); await env.DB.batch([env.DB.prepare("INSERT INTO users(id,name,email,mobile,password_hash,password_salt,role,status,created_at) VALUES(?,?,?,?,?,?,'operator','pending',?)").bind(idv,name,email,mobile||null,ph.hash,ph.salt,now),env.DB.prepare("INSERT INTO wallets(user_id,balance_paise,updated_at) VALUES(?,0,?)").bind(idv,now)]);
  return json({ok:true,message:"Registration received. Admin approval is required before login."},201);
 }
 if(method==="POST"&&path==="/auth/login"){
  const body=await req.json().catch(()=>null) as any;if(!body)return fail("Invalid JSON.");
  const email=clean(body.email,160).toLowerCase(),password=typeof body.password==="string"?body.password:"";
  const user=await env.DB.prepare("SELECT id,name,email,mobile,role,status,password_hash,password_salt FROM users WHERE email=?").bind(email).first<any>();
  if(!user)return fail("Invalid email or password.",401);
  const test=await passwordHash(password,unb64(user.password_salt));if(test.hash!==user.password_hash)return fail("Invalid email or password.",401);
  if(user.status!=="active")return fail("Your account is pending approval or suspended. Contact portal admin.",403);
  const token=await sign({sub:user.id,exp:Math.floor(Date.now()/1000)+60*60*12},env.JWT_SECRET);
  return json({ok:true,token,expiresIn:43200,user:{id:user.id,name:user.name,email:user.email,mobile:user.mobile,role:user.role}});
 }
 if(method==="POST"&&path==="/admin/bootstrap"){
  const key=req.headers.get("x-admin-setup-key");if(!env.ADMIN_SETUP_KEY||key!==env.ADMIN_SETUP_KEY)return fail("Not authorised.",403);
  const body=await req.json().catch(()=>null) as any;if(!body)return fail("Invalid JSON.");
  const name=clean(body.name,80),email=clean(body.email,160).toLowerCase(),password=typeof body.password==="string"?body.password:"";
  if(name.length<2||!/^\S+@\S+\.\S+$/.test(email)||password.length<12)return fail("Admin requires name, valid email and password of at least 12 characters.");
  const exists=await env.DB.prepare("SELECT id FROM users WHERE email=?").bind(email).first();if(exists)return fail("This email already exists.",409);
  const ph=await passwordHash(password),adminId=id(),now=new Date().toISOString();await env.DB.batch([env.DB.prepare("INSERT INTO users(id,name,email,password_hash,password_salt,role,status,created_at) VALUES(?,?,?,?,?,'admin','active',?)").bind(adminId,name,email,ph.hash,ph.salt,now),env.DB.prepare("INSERT INTO wallets(user_id,balance_paise,updated_at) VALUES(?,0,?)").bind(adminId,now)]);
  return json({ok:true,message:"First admin account created. Remove ADMIN_SETUP_KEY after setup."},201);
 }
 const user=await auth(req,env);if(!user)return fail("Please sign in to continue.",401);if(user.status!=="active")return fail("Account is not active.",403);
 if(method==="GET"&&path==="/auth/me")return json({ok:true,user});
 if(method==="GET"&&path==="/services"){const rows=await env.DB.prepare("SELECT id,name,category,description,customer_price,operator_price,status FROM services WHERE status='active' ORDER BY sort_order,name").all();return json({ok:true,services:rows.results});}
 if(method==="GET"&&path==="/templates"){
  const sql=user.role==="admin"?"SELECT id,name,category,width_mm,height_mm,theme,fields_json,background_front,background_back,positions_front_json,positions_back_json,active,updated_at FROM studio_templates ORDER BY updated_at DESC":"SELECT id,name,category,width_mm,height_mm,theme,fields_json,background_front,background_back,positions_front_json,positions_back_json,active,updated_at FROM studio_templates WHERE active=1 ORDER BY updated_at DESC";
  const rows=await env.DB.prepare(sql).all<any>();
  const templates=rows.results.map((r:any)=>({id:r.id,name:r.name,category:r.category,width:r.width_mm,height:r.height_mm,theme:r.theme,fields:JSON.parse(r.fields_json||"[]"),backgroundFrontDataUrl:r.background_front||undefined,backgroundBackDataUrl:r.background_back||undefined,positionsFront:JSON.parse(r.positions_front_json||"{}"),positionsBack:JSON.parse(r.positions_back_json||"{}"),active:Boolean(r.active),updatedAt:r.updated_at}));
  return json({ok:true,templates});
 }
 if(method==="GET"&&path==="/wallet"){const row=await env.DB.prepare("SELECT balance_paise,updated_at FROM wallets WHERE user_id=?").bind(user.id).first<any>();return json({ok:true,balancePaise:row?.balance_paise??0,updatedAt:row?.updated_at??null});}
 if(method==="GET"&&path==="/transactions"){const rows=await env.DB.prepare("SELECT id,kind,amount_paise,reference,description,status,created_at FROM transactions WHERE user_id=? ORDER BY created_at DESC LIMIT 100").bind(user.id).all();return json({ok:true,transactions:rows.results});}
 if(method==="GET"&&path==="/orders"){const sql=user.role==="admin"?"SELECT o.id,o.order_number,o.customer_name,o.service_name,o.amount_paise,o.status,o.created_at,u.name AS operator_name FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.created_at DESC LIMIT 200":"SELECT id,order_number,customer_name,service_name,amount_paise,status,created_at FROM orders WHERE user_id=? ORDER BY created_at DESC LIMIT 100";const rows=user.role==="admin"?await env.DB.prepare(sql).all():await env.DB.prepare(sql).bind(user.id).all();return json({ok:true,orders:rows.results});}
 if(method==="POST"&&path==="/orders"){
  const body=await req.json().catch(()=>null) as any;if(!body)return fail("Invalid JSON.");
  const customer=clean(body.customerName,100),serviceId=clean(body.serviceId,64);if(customer.length<2||!serviceId)return fail("Customer name and service are required.");
  const service=await env.DB.prepare("SELECT id,name,operator_price,status FROM services WHERE id=?").bind(serviceId).first<any>();if(!service||service.status!=="active")return fail("Service is unavailable.",404);
  const wallet=await env.DB.prepare("SELECT balance_paise FROM wallets WHERE user_id=?").bind(user.id).first<any>();const price=Number(service.operator_price);
  if(!wallet||wallet.balance_paise<price)return fail("Insufficient wallet balance.",409);
  const orderId=id(),orderNo="VSD-"+Date.now().toString().slice(-9),now=new Date().toISOString(),txId=id();
  const batch=await env.DB.batch([
   env.DB.prepare("INSERT INTO transactions(id,user_id,kind,amount_paise,reference,description,status,created_at) SELECT ?,?,'debit',?,?,?,'completed',? WHERE EXISTS (SELECT 1 FROM wallets WHERE user_id=? AND balance_paise>=?)").bind(txId,user.id,price,orderNo,"Order: "+service.name,now,user.id,price),
   env.DB.prepare("UPDATE wallets SET balance_paise=balance_paise-?,updated_at=? WHERE user_id=? AND EXISTS (SELECT 1 FROM transactions WHERE id=?)").bind(price,now,user.id,txId),
   env.DB.prepare("INSERT INTO orders(id,user_id,order_number,customer_name,service_id,service_name,amount_paise,status,created_at) SELECT ?,?,?,?,?,?,?,'pending',? WHERE EXISTS (SELECT 1 FROM transactions WHERE id=?)").bind(orderId,user.id,orderNo,customer,service.id,service.name,price,now,txId)
  ]);
  if(!batch[0]?.meta?.changes)return fail("Insufficient wallet balance.",409);
  if(!batch[2]?.meta?.changes)return fail("Order could not be created. Please contact support.",500);
  return json({ok:true,order:{id:orderId,orderNumber:orderNo,status:"pending"}},201);
 }
 if(user.role!=="admin")return fail("Admin permission required.",403);

 if(method==="POST"&&path==="/admin/templates"){
  const body=await req.json().catch(()=>null) as any;
  if(!body||typeof body!=="object")return fail("Invalid template payload.");
  const templateId=clean(body.id,80),name=clean(body.name,100),category=clean(body.category,50),width=Number(body.width),height=Number(body.height),theme=clean(body.theme,16),fields=Array.isArray(body.fields)?body.fields.filter((v:any)=>typeof v==="string").slice(0,40):[];
  if(!/^[a-zA-Z0-9_-]{2,80}$/.test(templateId)||name.length<2||!category||!Number.isFinite(width)||!Number.isFinite(height)||width<40||width>500||height<40||height>500||!/^#[0-9a-fA-F]{6}$/.test(theme)||!fields.length)return fail("Template fields, name, dimensions or theme colour are invalid.");
  const front=typeof body.backgroundFrontDataUrl==="string"?body.backgroundFrontDataUrl:"",back=typeof body.backgroundBackDataUrl==="string"?body.backgroundBackDataUrl:"";
  if(front.length>210000||back.length>210000)return fail("Each template background must be 150 KB or smaller.");
  const posF=JSON.stringify(body.positionsFront&&typeof body.positionsFront==="object"?body.positionsFront:{}),posB=JSON.stringify(body.positionsBack&&typeof body.positionsBack==="object"?body.positionsBack:{});
  const now=new Date().toISOString();
  await env.DB.prepare("INSERT INTO studio_templates(id,name,category,width_mm,height_mm,theme,fields_json,background_front,background_back,positions_front_json,positions_back_json,active,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,category=excluded.category,width_mm=excluded.width_mm,height_mm=excluded.height_mm,theme=excluded.theme,fields_json=excluded.fields_json,background_front=excluded.background_front,background_back=excluded.background_back,positions_front_json=excluded.positions_front_json,positions_back_json=excluded.positions_back_json,active=excluded.active,updated_at=excluded.updated_at").bind(templateId,name,category,width,height,theme,JSON.stringify(fields),front||null,back||null,posF,posB,body.active?1:0,now).run();
  return json({ok:true,id:templateId,updatedAt:now},201);
 }
 if(method==="PATCH"&&path.startsWith("/admin/templates/")){
  const templateId=path.split("/").pop()||"",body=await req.json().catch(()=>null) as any;
  if(typeof body?.active!=="boolean")return fail("Template active status is required.");
  const result=await env.DB.prepare("UPDATE studio_templates SET active=?,updated_at=? WHERE id=?").bind(body.active?1:0,new Date().toISOString(),templateId).run();
  if(!result.meta?.changes)return fail("Template not found.",404);return json({ok:true});
 }
 if(method==="DELETE"&&path.startsWith("/admin/templates/")){
  const templateId=path.split("/").pop()||"";
  const result=await env.DB.prepare("DELETE FROM studio_templates WHERE id=?").bind(templateId).run();
  if(!result.meta?.changes)return fail("Template not found.",404);return json({ok:true});
 }
 if(method==="GET"&&path==="/admin/operators"){const rows=await env.DB.prepare("SELECT id,name,email,mobile,status,created_at FROM users WHERE role='operator' ORDER BY created_at DESC LIMIT 500").all();return json({ok:true,operators:rows.results});}
 if(method==="PATCH"&&path.startsWith("/admin/operators/")){
  const operatorId=path.split("/").pop()||"",body=await req.json().catch(()=>null) as any;if(!body||!["active","pending","suspended"].includes(body.status))return fail("Valid status is required.");
  const result=await env.DB.prepare("UPDATE users SET status=? WHERE id=? AND role='operator'").bind(body.status,operatorId).run();if(!result.meta?.changes)return fail("Operator not found.",404);return json({ok:true});
 }
 if(method==="PATCH"&&path.startsWith("/admin/services/")){
  const serviceId=path.split("/").pop()||"",body=await req.json().catch(()=>null) as any;
  if(body?.status!==undefined&&!["active","inactive"].includes(body.status))return fail("Invalid service status.");
  if(body?.customerPrice!==undefined&&(!Number.isInteger(body.customerPrice)||body.customerPrice<0))return fail("Invalid customer price in paise.");
  if(body?.operatorPrice!==undefined&&(!Number.isInteger(body.operatorPrice)||body.operatorPrice<0))return fail("Invalid operator price in paise.");
  const row=await env.DB.prepare("SELECT id FROM services WHERE id=?").bind(serviceId).first();if(!row)return fail("Service not found.",404);
  await env.DB.prepare("UPDATE services SET status=COALESCE(?,status),customer_price=COALESCE(?,customer_price),operator_price=COALESCE(?,operator_price),updated_at=? WHERE id=?").bind(body.status??null,body.customerPrice??null,body.operatorPrice??null,new Date().toISOString(),serviceId).run();return json({ok:true});
 }
 if(method==="GET"&&path==="/admin/summary"){const [ops,orders,rev]=await Promise.all([env.DB.prepare("SELECT COUNT(*) AS total FROM users WHERE role='operator'").first<any>(),env.DB.prepare("SELECT COUNT(*) AS total FROM orders").first<any>(),env.DB.prepare("SELECT COALESCE(SUM(amount_paise),0) AS total FROM transactions WHERE kind='debit' AND status='completed'").first<any>()]);return json({ok:true,operators:ops?.total??0,orders:orders?.total??0,processedPaise:rev?.total??0});}
 return fail("API endpoint not found.",404);
}
export default {async fetch(req:Request,env:Env):Promise<Response>{
 const url=new URL(req.url);
 if(url.pathname.startsWith("/api/")){
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{"allow":"GET,POST,PATCH,DELETE,OPTIONS","access-control-allow-methods":"GET,POST,PATCH,DELETE,OPTIONS","access-control-allow-headers":"Authorization, Content-Type, x-admin-setup-key"}});
  if(!["GET","POST","PATCH","DELETE"].includes(req.method))return fail("Method not allowed.",405);
  const origin=req.headers.get("origin");if(origin&&new URL(origin).host!==url.host)return fail("Cross-origin request blocked.",403);
  try{return await route(req,env);}catch(e){console.error("API error",e);return fail("Unexpected server error. Check Worker logs.",500);}
 }
 return env.ASSETS ? env.ASSETS.fetch(req) : fail("Static assets binding ASSETS is unavailable in this preview environment.",503);
}};
