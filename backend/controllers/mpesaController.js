
import axios from "axios";
import dayjs from "dayjs";
import Visitor from "../models/Visitor.js";

function b64(s){ return Buffer.from(s).toString("base64"); }
async function getAccessToken(){
  const key = process.env.MPESA_CONSUMER_KEY, secret = process.env.MPESA_CONSUMER_SECRET;
  const url = process.env.DARAJA_OAUTH_URL || "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials";
  const auth = b64(`${key}:${secret}`);
  const { data } = await axios.get(url, { headers:{ Authorization:`Basic ${auth}` } });
  return data.access_token;
}

// Helper: initiate an STK request programmatically
export async function initiateStk(phone, amount = 10, visitorId = null){
  if(!phone) throw new Error("Phone required");
  const token = await getAccessToken();
  const shortcode = process.env.MPESA_SHORTCODE, passkey = process.env.MPESA_PASSKEY;
  const timestamp = dayjs().format("YYYYMMDDHHmmss");
  const password = b64(`${shortcode}${passkey}${timestamp}`);
  const payload = {
    BusinessShortCode: shortcode, Password: password, Timestamp: timestamp, TransactionType:"CustomerPayBillOnline",
    Amount:Number(amount), PartyA:phone, PartyB:shortcode, PhoneNumber:phone,
    CallBackURL:process.env.MPESA_CALLBACK_URL, AccountReference:"VisitorPayment", TransactionDesc:"Visitor Entry Fee"
  };
  const url = process.env.DARAJA_STK_URL || "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest";
  const { data } = await axios.post(url, payload, { headers:{ Authorization:`Bearer ${token}` } });
  if(visitorId){ await Visitor.findByIdAndUpdate(visitorId, { amount:Number(amount) }, { new:true }); }
  return data;
}

export async function stkPush(req,res){
  try{
    const { phone, amount=10, visitorId } = req.body;
    if(!phone) return res.status(400).json({ message:"Phone required" });
    const data = await initiateStk(phone, amount, visitorId);
    res.json({ message:"STK push initiated", mpesa:data });
  }catch(e){ res.status(500).json({ message:"STK push failed", error: e.response?.data || e.message }); }
}
export async function mpesaCallback(req,res){
  try{
    const cb = req.body?.Body?.stkCallback || {};
    const resultCode = cb?.ResultCode, resultDesc = cb?.ResultDesc;
    const items = cb?.CallbackMetadata?.Item || [];
    const mpesaReceipt = items.find(i=>i.Name==="MpesaReceiptNumber")?.Value;
    const amount = items.find(i=>i.Name==="Amount")?.Value;
    const phoneRaw = items.find(i=>i.Name==="PhoneNumber")?.Value;

    // Normalize phone to local 0-prefixed format (e.g. 0722...)
    function normalizeToLocal(p){
      if(!p) return p;
      let s = String(p).replace(/\D/g,'');
      if(s.startsWith('254')) s = '0' + s.slice(3);
      else if(s.startsWith('7')) s = '0' + s;
      return s;
    }

    const phone = normalizeToLocal(phoneRaw);

    // Try to find visitor by exact phone or by matching the last 9 digits
    let v = null;
    if(phone){
      const last9 = phone.replace(/\D/g,'').slice(-9);
      v = await Visitor.findOne({ $or:[ { phone }, { phone: new RegExp(last9 + '$') } ] }).sort({ createdAt:-1 });
    }

    if(v){
      const paidAmount = resultCode === 0 ? (Number(amount) || 5) : (Number(amount) || v.amount || 0);
      await Visitor.findByIdAndUpdate(v._id, {
        paymentStatus: resultCode === 0 ? "Paid" : "Failed",
        transactionId: mpesaReceipt || resultDesc,
        amount: paidAmount
      });
    } else {
      console.warn('MPESA callback: visitor not found for phone', phoneRaw, phone);
    }

    res.json({ ok:true });
  }catch(e){
    console.error('mpesaCallback error', e);
    res.status(500).json({ message:e.message });
  }
}
