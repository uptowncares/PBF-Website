
const mongoose = require('mongoose');
require('dotenv/config');


if (process.env['MONGO_DB_CONNECTION_STRING']) {
    mongoose.connect(process.env['MONGO_DB_CONNECTION_STRING']).catch((error) => console.error("DB connection error", error.message));
}
const db = mongoose.connection;

const contactSchema = mongoose.Schema({
    name: {type: String, required: true},
    email: {type: String, required: true},
    subject: {type: String, required: true},
    message: {type: String, required: true}
});

const volunteerSchema = mongoose.Schema({
    name: {type: String, required: true},
    email: {type: String, required: true},
    event: {type: String, required: true},
    date: {type: String, required: true},
    description: {type: String, required: true}
});

const metricsScehma = mongoose.Schema({
    totalVisits: Number
});



const contactModel = mongoose.model('new-contact', contactSchema, 'Contact_requests');

const volunteerModel = mongoose.model('new-volunteer', volunteerSchema, 'Volunteers');

const metricsModel = mongoose.model('metricsObject', metricsScehma, 'site-metrics');


const add_new_volunteer = async(name, email, event, date, description) => {
    const newVolunteer = volunteerModel({name: name, email: email, event: event, date: date, description: description});
    try{
        await newVolunteer.save();
        return true;
    }catch(error){
        console.log(error);
        return false;
    }
}

const remove_volunteer = async(name, email, event, date) => {
    try{
        await volunteerModel.findOneAndDelete({name: name, email: email, event: event, date: date});
        return true;
    }catch(error){
        console.error(error);
    }
    return false;
}

const add_new_contact = async(name, email, subject, message) => {
    const newContact = contactModel({name: name, email: email, subject: subject, message: message});
    try{
        await newContact.save();
        return true;
    }catch(error){
        console.log(error);
        return false;
    }
}

const increment_visits = async() => {
    try{
        await metricsModel.findOneAndUpdate({},
        {$inc : {totalVisits : 1}},
        {returnDocument : 'after'});
        return true;
    }catch(error){
        console.error(error);
        return false;
    }
}

db.once("open", () => {
    console.log("Connected to MongoDB Database");
});

module.exports = { add_new_contact, add_new_volunteer, remove_volunteer, increment_visits }

