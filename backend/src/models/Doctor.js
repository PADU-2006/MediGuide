import mongoose from 'mongoose';export default mongoose.model('Doctor',new mongoose.Schema({name:String,specialty:String,experience:Number,rating:Number,availability:[String],bio:String}));
