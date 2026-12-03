

import loader from './loading_script.js';

const TUESDAY = 2;
document.addEventListener("DOMContentLoaded", () => {
    populate_event_dates();
    dismiss_notification_functionality();
    volunteer_form_functionality();
    toggle_event_data_functionality();
    toggle_dates_functionality();
    date_autofill_functionality();

});


const add_to_event_list = function(givenDay, dateUIContainer){
    const dateUIElement = document.createElement('div');
    dateUIElement.id = `${givenDay.getFullYear()}-${String(givenDay.getMonth() + 1).padStart(2, "0")}-${String(givenDay.getDate()).padStart(2, "0")}`;
    dateUIElement.textContent = givenDay.toDateString();
    dateUIContainer.appendChild(dateUIElement);
}

const populate_event_dates = function(){
    const dateUIContainer = Array.from(document.getElementsByClassName("dates"))[0];
    let givenDay = new Date();
    while(((dateUIContainer.children).length) < 5){
        givenDay.setDate(givenDay.getDate() + 1);
        if(givenDay.getDay() == TUESDAY) add_to_event_list(givenDay, dateUIContainer);
    }
}

const date_autofill_functionality = function(){
    let dates = document.getElementsByClassName("dates");
    if(dates.length > 0){
        dates = Array.from(Array.from(dates)[0].children);
        dates.forEach((dateElement) => {
            dateElement.addEventListener("click", (event) => {
                Array.from(document.getElementsByName("volunteer-form"))[0].scrollIntoView({behavior:"smooth"});
                const dateInput = Array.from(document.getElementsByTagName('input'))[2];
                flicker_date_autofill(dateInput, event);
            })
        })
    }
}

const flicker_date_autofill = function(dateInput, event){
    const cycle = 800;
    for(let i = 0; i < 4; i++){
        setTimeout(() => {
            dateInput.value = "";
        }, i * cycle);
        setTimeout(() => {
            dateInput.value = event.target.id;
        }, i * cycle + 200)
    }
}

const toggle_dates_functionality = function(){
    const eventDatesToggle = document.getElementById("events").children[1].children[1].children[2].children[0].children[1];
    eventDatesToggle.addEventListener("click", (event) => {
        event.target.classList.toggle("toggle-show");
        const dates = event.target.parentNode.parentNode.children[1];
        dates.classList.toggle("dates-open");
    });
}

const toggle_event_data_functionality = function(){
    const eventDataToggle = document.getElementById("events").children[1].children[0].children[0];
    eventDataToggle.addEventListener("click", (event) => {
        event.target.classList.toggle("toggle-show2");
        const eventData = event.target.parentNode.parentNode.children[1];
        eventData.classList.toggle("event-data-open");
    });

}

const volunteer_form_functionality = function(){
    const form = Array.from(document.getElementsByName("volunteer-form"))[0];
    form.addEventListener("submit", (event) => process_volunteer_request(event));
}

const available_date = function(date, event){
    const userDate = new Date(String(date).replace(/-/g, '\/'));
    if(((userDate.getDate()) - (new Date().getDate())) > 0){
        if(event == "serve-a-soul"){
            if(userDate.getDay() == 2) return true;
        }
    }
    return false;
}

const process_volunteer_request = function(event){
    event.preventDefault();
    const inputs = Array.from(document.getElementsByTagName('input'));
    const select = Array.from(document.getElementsByTagName('select'))[0];
    const textarea = Array.from(document.getElementsByTagName('textarea'))[0];
    let invalidForm = false;
    if(textarea.value == "") invalidForm = true;
    if(!invalidForm){
        for(let i = 0; i < inputs.length; i++){
            if(inputs[i].value == ""){
                invalidForm = true;
                break;
            }
        }
        if(!invalidForm){
            const name = inputs[0].value;
            const email = inputs[1].value;
            const date = inputs[2].value;
            const event = select.value;
            const description = textarea.value;
            if(available_date(date, event)){
                send_volunteer_request(name, email, date, event, description, inputs, textarea);
                return;
            }
            system_notification("Uh Oh!", "Please choose another date, the selected event is not available on that date", true);
            return;
        }
        system_notification("Please fill out the entire form", "", true);
        return;
    }
    system_notification("Please add a description of activites to the volunteer form", "This helps us make sure volunteers understand what to expect", true);
    return;
}

const clear_form = function(inputs, textarea){
    for(let i = 0; i < inputs.length; i++){
        inputs[i].value = "";
    }
    textarea.value = "";
}

const send_volunteer_request = async(name, email, date, event, description, inputs, textarea) => {
    let animationInstance = false;
    const timer = setTimeout(() => {
        animationInstance = loader.show_loading();
    }, 500);
    try{
        const response = await fetch("https://pbf-website.onrender.com/volunteer-registration", {
            method: "POST",
            headers: {"Content-type": "application/json"},
            body: JSON.stringify({
                "name": name,
                "email": email,
                "date": date,
                "event": event,
                "description": description
            })
        })
        switch(response.status){
            case 201:
                clear_form(inputs, textarea);
                system_notification("Thank you for signing up, we'll see you soon!", "You should expect an email to confirm your registration to our event! Please check your spam/junk folder.", true);
                break;
            case 400:
                system_notification("please try again.", "There was an issue with that request", true);
                break;
            case 500:
                system_notification("please try again", "There seems to have been an issue adding your request to our records", true);
                break;
            case 502:
                clear_form(inputs, textarea);
                const eventData = (await response.json())["data"];
                system_notification( "Thank you for signing up!", `We had an issue reaching your inbox, please retain the event information for your records:${eventData}`, true);
                break;
        }
    }catch(error){
        // The form server could not be reached: hand the sign-up to the visitor's email app instead.
        const body = "Volunteer sign-up\nName: " + name + "\nEmail: " + email + "\nProgram: " + event + "\nDate: " + date + "\nNotes: " + description;
        location.href = "mailto:info@peggybeatricefoundation.org?subject=" + encodeURIComponent("Volunteer sign-up from " + name) + "&body=" + encodeURIComponent(body);
        system_notification("Your email app is opening", "Our sign-up server did not answer, so we filled in an email to info@peggybeatricefoundation.org for you. Just press send.", true);
    }finally{
        clearTimeout(timer);
        if(animationInstance) loader.dismiss_loading(animationInstance);
    }
}

const dismiss_notification_functionality = function(){
    const button = document.getElementById('notification-confirmation');
    button.addEventListener('click', () => system_notification("", "", false));
}

const populate_notification_text = function(parent, h1, h2){
    const title = parent.children[0];
    title.textContent = h1;
    const subtitle = parent.children[1];
    subtitle.textContent = h2;
}

const system_notification = function(h1, h2, boolean){
    const backdrop = document.getElementById('backdrop');
    const notification = document.getElementById('notification-modal');
    if(boolean){
        backdrop.classList.add('show-backdrop');
        notification.classList.add('show-notification');
        populate_notification_text(notification, h1, h2);
    }
    else{
        notification.classList.remove('show-notification');
        backdrop.classList.remove('show-backdrop');
    }
}