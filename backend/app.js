const express=require('express'); const cors=require('cors'); const morgan=require('morgan'); const rateLimit=require('express-rate-limit'); const {z}=require('zod'); const {Pool}=require('pg'); const swaggerUi=require('swagger-ui-express'); const fs=require('fs'); const path=require('path'); const crypto=require('crypto'); const promBundle=require('express-prom-bundle'); const {sendAppointmentEmail}=require('./email'); const {requireAuth}=require('./auth'); require('dotenv').config();
const app=express();
const pool=new Pool({host:process.env.PGHOST||'localhost',port:parseInt(process.env.PGPORT||'5432',10),database:process.env.PGDATABASE||'lawfirm',user:process.env.PGUSER||'law',password:process.env.PGPASSWORD||'lawpass'});
// per-request CSP nonce
app.use((req,res,next)=>{ const nonce=crypto.randomBytes(16).toString('base64'); res.locals.nonce=nonce; res.setHeader('Content-Security-Policy',["default-src 'none'","script-src 'self' 'nonce-"+nonce+"'","style-src 'self' 'nonce-"+nonce+"'","img-src 'self' data:","connect-src 'self'","frame-ancestors 'none'","base-uri 'self'","form-action 'self'"].join('; ')); next();});
// metrics
app.use(promBundle({ includeMethod:true, includePath:true, metricsPath:'/metrics' }));
// middleware
app.use(cors({origin:process.env.CORS_ORIGIN||'http://localhost:4000'}));
app.use(morgan('combined'));
app.use(express.json({limit:'200kb'}));
app.use(rateLimit({windowMs:15*60*1000,max:200,standardHeaders:true,legacyHeaders:false}));
// docs
const openapiPath=path.join(__dirname,'openapi.yaml'); if(fs.existsSync(openapiPath)){ const yaml=require('js-yaml'); const doc=yaml.load(fs.readFileSync(openapiPath,'utf8')); app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(doc)); }
// health
app.get('/api/health', async (req,res)=>{ try{ await pool.query('SELECT 1'); res.json({ok:true}); }catch(e){ res.status(500).json({ok:false,error:e.message}); }});
// auth
app.post('/api/auth/login',(req,res)=>{ const {username,password}=req.body||{}; const u=process.env.ADMIN_USER||'admin', p=process.env.ADMIN_PASS||'admin123'; if(username===u && password===p){ const jwt=require('jsonwebtoken'); const t=jwt.sign({sub:username,role:'admin'},process.env.JWT_SECRET||'dev-secret',{expiresIn:'8h'}); return res.json({token:t}); } return res.status(401).json({error:'invalid credentials'}); });
// schema
const Appt=z.object({ name:z.string().min(1).max(120), email:z.string().email().max(200), phone:z.string().max(50).optional().nullable(), datetime:z.string().min(5), message:z.string().max(2000).optional().nullable() });
// list
app.get('/api/appointments', async (req,res)=>{ try{ const {rows}=await pool.query(`SELECT id,name,email,phone,datetime,message,created_at,status,approved_at FROM appointments ORDER BY created_at DESC LIMIT 200`); res.json(rows);}catch(e){res.status(500).json({error:e.message});}});
// one
app.get('/api/appointments/:id', async (req,res)=>{ const id=Number(req.params.id); if(!Number.isInteger(id)) return res.status(400).json({error:'invalid id'}); try{ const {rows}=await pool.query('SELECT id,name,email,phone,datetime,message,created_at,status,approved_at FROM appointments WHERE id=$1',[id]); if(!rows.length) return res.status(404).json({error:'not found'}); res.json(rows[0]); }catch(e){res.status(500).json({error:e.message});}});
// create
app.post('/api/appointments', async (req,res)=>{ const parsed=Appt.safeParse(req.body); if(!parsed.success) return res.status(400).json({error:parsed.error.flatten()}); const {name,email,phone,datetime,message}=parsed.data; try{ const {rows}=await pool.query('INSERT INTO appointments (name,email,phone,datetime,message) VALUES ($1,$2,$3,$4,$5) RETURNING id',[name,email,phone||null,datetime,message||null]); const id=rows[0].id; const to=process.env.NOTIFY_TO||'admin@example.com', from=process.env.NOTIFY_FROM||'noreply@example.com', subject=`New appointment #${id}`, text=`Name: ${name}\nEmail: ${email}\nPhone: ${phone||''}\nWhen: ${datetime}\nMessage: ${message||''}`; sendAppointmentEmail({to,from,subject,text}).catch(()=>{}); res.status(201).json({id}); }catch(e){res.status(500).json({error:e.message});}});
// update
app.put('/api/appointments/:id', async (req,res)=>{ const id=Number(req.params.id); if(!Number.isInteger(id)) return res.status(400).json({error:'invalid id'}); const parsed=Appt.safeParse(req.body); if(!parsed.success) return res.status(400).json({error:parsed.error.flatten()}); const {name,email,phone,datetime,message}=parsed.data; try{ const {rows}=await pool.query('UPDATE appointments SET name=$1,email=$2,phone=$3,datetime=$4,message=$5 WHERE id=$6 RETURNING id',[name,email,phone||null,datetime,message||null,id]); if(!rows.length) return res.status(404).json({error:'not found'}); res.json({id:rows[0].id,updated:true}); }catch(e){res.status(500).json({error:e.message});}});
// approve
app.post('/api/appointments/:id/approve', requireAuth, async (req,res)=>{ const id=Number(req.params.id); if(!Number.isInteger(id)) return res.status(400).json({error:'invalid id'}); try{ const {rows}=await pool.query("UPDATE appointments SET status='approved', approved_at=NOW() WHERE id=$1 RETURNING id,status,approved_at",[id]); if(!rows.length) return res.status(404).json({error:'not found'}); res.json(rows[0]); }catch(e){res.status(500).json({error:e.message});}});
// delete
app.delete('/api/appointments/:id', requireAuth, async (req,res)=>{ const id=Number(req.params.id); if(!Number.isInteger(id)) return res.status(400).json({error:'invalid id'}); try{ const {rowCount}=await pool.query('DELETE FROM appointments WHERE id=$1',[id]); if(!rowCount) return res.status(404).json({error:'not found'}); res.status(204).send(); }catch(e){res.status(500).json({error:e.message});}});
module.exports={app,pool};