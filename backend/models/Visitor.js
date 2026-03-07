
import mongoose from "mongoose";
// Add 'Paid' to the paymentStatus enum so successful payments store correctly
const visitorSchema = new mongoose.Schema({
	name:{type:String,required:true},
	idNumber:{type:String,required:true},
	carNumber:{type:String},
	personToVisit:{type:String,required:true},
	reason:{type:String},
	phone:{type:String,required:true},
	image:{type:String},
	timeIn:{type:Date,default:Date.now},
	timeOut:{type:Date},
	paymentStatus:{type:String,enum:["Pending","Success","Paid","Failed","N/A"],default:"Pending"},
	transactionId:{type:String},
	amount:{type:Number,default:0},
	voiceConversation: [{ question: String, response: String, timestamp: Date }]
}, { timestamps:true });

export default mongoose.model("Visitor", visitorSchema);
