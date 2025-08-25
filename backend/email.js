const sgMail=require('@sendgrid/mail'); const nodemailer=require('nodemailer');
async function sendAppointmentEmail({to,from,subject,text}){
  if(process.env.SENDGRID_API_KEY){ try{ sgMail.setApiKey(process.env.SENDGRID_API_KEY); await sgMail.send({to,from,subject,text}); return true; }catch(e){ console.error('SendGrid error:',e.message);} }
  if(process.env.SMTP_HOST){ const tr=nodemailer.createTransport({host:process.env.SMTP_HOST,port:parseInt(process.env.SMTP_PORT||'587',10),secure:false,auth:process.env.SMTP_USER?{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}:undefined}); await tr.sendMail({to,from,subject,text}); return true; }
  return false;
}
module.exports={sendAppointmentEmail};