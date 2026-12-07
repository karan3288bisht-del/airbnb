const mongoose = require('mongoose');
const homeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  rating: {
    type: Number,
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  photo:{
    type:String,
    description:String,
  }
});

const Home = mongoose.model("Home", homeSchema);

Home.fetchAll = function () {
  return Home.find().exec();
};



Home.findById = function (homeid) {
  return Home.findOne({ _id: homeid }).exec();
};
homeSchema.pre("findOneAndUpdate",async function (next){
const homeId=this.getQuery()["_id"]
await Favourit.deletMany({houseId:homeId})
next();
}) 

module.exports = Home;
