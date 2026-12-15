// Sample questions for the ?preview= screens only (game and admin). This file is loaded only when a
// preview is opened; live play never loads it: the real questions and answers stay on the server.
// Row: [question, right, wrong 1, wrong 2, wrong 3, level 1-3, tune id | photo { type, img, alt }]
const bank: Record<string, unknown[][]> = {
  movies: [
    ["Which film has a great white shark circling Amity Island?", "Jaws", "The Abyss", "Open Water", "Deep Blue Sea", 1],
    ["Which film takes place on the moon Pandora?", "Avatar", "Dune", "Interstellar", "Gravity", 1],
    ["A clownfish called Marlin searches for his son in…", "Finding Nemo", "Shark Tale", "Moana", "Luca", 1],
    ["Which colour pill does Neo swallow in The Matrix?", "Red", "Blue", "Green", "White", 2],
    ["Which film follows a man who lives the same February day again and again?", "Groundhog Day", "About Time", "Click", "Big", 2],
    ["The hotel in The Shining is called…", "The Overlook", "The Continental", "The Bates", "The Dolphin", 2],
    ["Which film won the very first Oscar for best picture?", "Wings", "Sunrise", "Metropolis", "The Jazz Singer", 3],
    ["Which city is the setting of the film Amélie?", "Paris", "Lyon", "Brussels", "Geneva", 2],
  ],
  europe: [
    ["Which country is shaped like a boot?", "Italy", "Greece", "Portugal", "Croatia", 1],
    ["Which city is divided by the Bosphorus strait?", "Istanbul", "Athens", "Odesa", "Varna", 1],
    ["Which river runs through Budapest?", "Danube", "Rhine", "Elbe", "Sava", 2],
    ["Which is the smallest state in Europe?", "Vatican City", "Monaco", "San Marino", "Malta", 2],
  ],
  classical: [
    ["Which piece is this?", "Ode to Joy", "Für Elise", "Canon in D", "Spring", 1, "ode"],
    ["Which piece is this?", "Für Elise", "Moonlight Sonata", "Ode to Joy", "The Blue Danube", 1, "elise"],
    ["Which piece is this?", "In the Hall of the Mountain King", "Ride of the Valkyries", "William Tell Overture", "Flight of the Bumblebee", 2, "hall"],
    ["Which piece is this?", "Eine kleine Nachtmusik", "The Four Seasons", "Turkish March", "Air on the G String", 2, "nacht"],
    ["Which piece is this?", "Ode to Joy", "Hallelujah Chorus", "Bolero", "Carmen", 1, "ode"],
    ["Which piece is this?", "Für Elise", "Clair de Lune", "Gymnopédie No. 1", "Minute Waltz", 2, "elise"],
    ["Which piece is this?", "Eine kleine Nachtmusik", "Swan Lake", "The Nutcracker", "Peer Gynt", 3, "nacht"],
  ],
  flags: [
    ["How many stars are on the flag of the European Union?", "12", "10", "15", "27", 1],
    ["Which shape is the flag of Switzerland?", "Square", "Triangle", "Circle", "Pennant", 2],
    ["", "Japan", "South Korea", "Bangladesh", "China", 1, { type: "photo", img: "flag_jp", alt: "White flag with a red circle" }],
    ["", "Sweden", "Norway", "Finland", "Denmark", 1, { type: "photo", img: "flag_se", alt: "Yellow cross on blue" }],
    ["", "Belgium", "Germany", "Romania", "Chad", 2, { type: "photo", img: "flag_be", alt: "Black, yellow and red vertical stripes" }],
    ["", "Ireland", "Italy", "Ivory Coast", "India", 2, { type: "photo", img: "flag_ie", alt: "Green, white and orange vertical stripes" }],
    ["", "Brazil", "Portugal", "Jamaica", "Bolivia", 1, { type: "photo", img: "flag_br", alt: "Green flag with a yellow diamond and a blue globe" }],
    ["This flag flies over which country?", "Greece", "Finland", "Israel", "Uruguay", 1, { type: "photo_text", img: "flag_gr", alt: "Blue and white stripes with a white cross" }],
    ["This flag flies over which country?", "Italy", "Ireland", "Mexico", "Hungary", 1, { type: "photo_text", img: "flag_it", alt: "Green, white and red vertical stripes" }],
    ["This flag flies over which country?", "Norway", "Iceland", "Denmark", "Sweden", 2, { type: "photo_text", img: "flag_no", alt: "Red flag with a blue cross outlined in white" }],
    ["This flag flies over which country?", "Poland", "Indonesia", "Monaco", "Austria", 2, { type: "photo_text", img: "flag_pl", alt: "White over red" }],
    ["This flag flies over which country?", "Ukraine", "Sweden", "Kazakhstan", "Palau", 1, { type: "photo_text", img: "flag_ua", alt: "Blue over yellow" }],
  ],
};
export default bank;
