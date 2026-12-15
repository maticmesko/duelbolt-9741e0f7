// @ts-nocheck
/* eslint-disable */
// Game: ported 1:1 from the DUELBOLT prototype (main.js). Same rules and numbers; do not "clean up".
import * as React from "react";
import { AppView } from "./views";
import * as net from "./net";

/* ---------- topics & question bank (sample set for the prototype) ---------- */
// q: [question, correct, wrong1, wrong2, wrong3, difficulty 1-3]
var TOPICS = [
  { id: 'capitals', name: 'World Capitals', cat: 'Geography', hue: 'blue', ic: 'globe', q: [
    ['Capital of Australia?', 'Canberra', 'Sydney', 'Melbourne', 'Perth', 1],
    ['Capital of Canada?', 'Ottawa', 'Toronto', 'Vancouver', 'Montreal', 1],
    ['Capital of Slovenia?', 'Ljubljana', 'Maribor', 'Bled', 'Koper', 1],
    ['Capital of Turkey?', 'Ankara', 'Istanbul', 'Izmir', 'Bursa', 1],
    ['Capital of Brazil?', 'Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador', 1],
    ['Capital of Morocco?', 'Rabat', 'Casablanca', 'Marrakesh', 'Fes', 2],
    ['Capital of New Zealand?', 'Wellington', 'Auckland', 'Christchurch', 'Hamilton', 2],
    ['Capital of Switzerland (federal city)?', 'Bern', 'Zurich', 'Geneva', 'Basel', 2],
    ['Capital of Vietnam?', 'Hanoi', 'Ho Chi Minh City', 'Da Nang', 'Hue', 2],
    ['Capital of Nigeria?', 'Abuja', 'Lagos', 'Kano', 'Ibadan', 2],
    ['Capital of Kazakhstan?', 'Astana', 'Almaty', 'Shymkent', 'Karaganda', 3],
    ['Capital of Myanmar?', 'Naypyidaw', 'Yangon', 'Mandalay', 'Bago', 3]
  ] },
  { id: 'geo', name: 'Geography', cat: 'Geography', hue: 'mint', ic: 'mountain', q: [
    ['Longest river in Europe?', 'Volga', 'Danube', 'Rhine', 'Dnieper', 2],
    ['Highest mountain in the world?', 'Mount Everest', 'K2', 'Kangchenjunga', 'Lhotse', 1],
    ['Largest ocean?', 'Pacific', 'Atlantic', 'Indian', 'Arctic', 1],
    ['Largest country by area?', 'Russia', 'Canada', 'China', 'USA', 1],
    ['Which country has the most islands?', 'Sweden', 'Indonesia', 'Philippines', 'Japan', 3],
    ['The Atacama Desert is in…', 'Chile', 'Peru', 'Mexico', 'Namibia', 2],
    ['Highest peak in Slovenia?', 'Triglav', 'Grintovec', 'Stol', 'Mangart', 1],
    ['Smallest country in the world?', 'Vatican City', 'Monaco', 'San Marino', 'Liechtenstein', 1],
    ['Lake Titicaca lies on the border of Peru and…', 'Bolivia', 'Chile', 'Ecuador', 'Brazil', 2],
    ['Which sea has no coastline?', 'Sargasso Sea', 'Coral Sea', 'Tasman Sea', 'Arabian Sea', 3],
    ['Largest island in the Mediterranean?', 'Sicily', 'Sardinia', 'Cyprus', 'Crete', 2],
    ['The Danube flows into the…', 'Black Sea', 'Adriatic Sea', 'Baltic Sea', 'Aegean Sea', 2]
  ] },
  { id: 'space', name: 'Space', cat: 'Science', hue: 'violet', ic: 'planet', q: [
    ['Largest planet in our solar system?', 'Jupiter', 'Saturn', 'Neptune', 'Uranus', 1],
    ['Closest planet to the Sun?', 'Mercury', 'Venus', 'Mars', 'Earth', 1],
    ['First person to walk on the Moon?', 'Neil Armstrong', 'Buzz Aldrin', 'Yuri Gagarin', 'Michael Collins', 1],
    ['The Red Planet is…', 'Mars', 'Venus', 'Jupiter', 'Mercury', 1],
    ['First human in space?', 'Yuri Gagarin', 'Alan Shepard', 'John Glenn', 'Valentina Tereshkova', 1],
    ['Which planet has the most known moons (2024)?', 'Saturn', 'Jupiter', 'Uranus', 'Neptune', 3],
    ['Hottest planet in the solar system?', 'Venus', 'Mercury', 'Mars', 'Jupiter', 2],
    ['Our galaxy is called the…', 'Milky Way', 'Andromeda', 'Triangulum', 'Sombrero', 1],
    ['Light from the Sun reaches Earth in about…', '8 minutes', '8 seconds', '8 hours', '80 minutes', 2],
    ['Pluto was reclassified as a dwarf planet in…', '2006', '1996', '2010', '2001', 2],
    ['Which planet rotates on its side?', 'Uranus', 'Neptune', 'Saturn', 'Venus', 2],
    ['Space telescope launched in 2021?', 'James Webb', 'Hubble', 'Kepler', 'Spitzer', 2]
  ] },
  { id: 'body', name: 'Human Body', cat: 'Science', hue: 'coral', ic: 'heart', q: [
    ['How many bones in an adult human body?', '206', '186', '226', '256', 2],
    ['Largest organ of the human body?', 'Skin', 'Liver', 'Brain', 'Lungs', 1],
    ['Smallest bone is found in the…', 'Ear', 'Toe', 'Finger', 'Nose', 2],
    ['How many chambers does the heart have?', '4', '2', '3', '6', 1],
    ['Red blood cells carry oxygen using…', 'Haemoglobin', 'Insulin', 'Keratin', 'Collagen', 2],
    ['Which organ produces insulin?', 'Pancreas', 'Liver', 'Kidney', 'Spleen', 2],
    ['Adults usually have how many teeth?', '32', '28', '30', '36', 1],
    ['The femur is in the…', 'Thigh', 'Arm', 'Skull', 'Chest', 1],
    ['Which vitamin does sunlight help the body make?', 'Vitamin D', 'Vitamin C', 'Vitamin A', 'Vitamin B12', 1],
    ['The strongest muscle by force is the…', 'Masseter (jaw)', 'Biceps', 'Heart', 'Tongue', 3],
    ['Where is the cornea?', 'Eye', 'Ear', 'Knee', 'Throat', 1],
    ['Blood type known as the universal donor?', 'O negative', 'AB positive', 'A negative', 'B positive', 2]
  ] },
  { id: 'animals', name: 'Animals', cat: 'Nature', hue: 'mint', ic: 'paw', q: [
    ['Fastest land animal?', 'Cheetah', 'Lion', 'Pronghorn', 'Greyhound', 1],
    ['Largest animal ever known?', 'Blue whale', 'African elephant', 'Megalodon', 'Argentinosaurus', 1],
    ['A group of crows is called a…', 'Murder', 'Pack', 'Pride', 'School', 2],
    ['How many hearts does an octopus have?', '3', '1', '2', '8', 2],
    ['Which mammal can truly fly?', 'Bat', 'Flying squirrel', 'Sugar glider', 'Colugo', 1],
    ['A baby kangaroo is a…', 'Joey', 'Kit', 'Cub', 'Calf', 1],
    ['The olm, a cave salamander, is famous in…', 'Slovenia', 'Norway', 'Portugal', 'Greece', 2],
    ['Which bird lays the largest eggs?', 'Ostrich', 'Emu', 'Albatross', 'Condor', 1],
    ['Pandas mostly eat…', 'Bamboo', 'Fish', 'Berries', 'Insects', 1],
    ['How many legs does a spider have?', '8', '6', '10', '12', 1],
    ['Which animal sleeps standing up?', 'Horse', 'Cat', 'Dog', 'Rabbit', 2],
    ['A narwhal’s tusk is actually a…', 'Tooth', 'Horn', 'Bone', 'Nose', 2]
  ] },
  { id: 'football', name: 'Football', cat: 'Sport', hue: 'mint', ic: 'ball', q: [
    ['Country with the most World Cup titles?', 'Brazil', 'Germany', 'Italy', 'Argentina', 1],
    ['Who won the 2022 World Cup?', 'Argentina', 'France', 'Croatia', 'Brazil', 1],
    ['How many players per team on the pitch?', '11', '10', '12', '9', 1],
    ['Which club plays at Anfield?', 'Liverpool', 'Everton', 'Man United', 'Chelsea', 1],
    ['Slovenian goalkeeper who long played for Atlético Madrid?', 'Jan Oblak', 'Samir Handanović', 'Vid Belec', 'Klemen Lavrič', 1],
    ['A “hat-trick” means scoring…', '3 goals', '2 goals', '4 goals', 'From a corner', 1],
    ['Where was the first World Cup held (1930)?', 'Uruguay', 'Brazil', 'Italy', 'England', 2],
    ['Club with the most Champions League/European Cup titles?', 'Real Madrid', 'AC Milan', 'Bayern Munich', 'Liverpool', 1],
    ['Euro 2016 winner?', 'Portugal', 'France', 'Germany', 'Spain', 2],
    ['Length of a regular match (without extra time)?', '90 minutes', '80 minutes', '100 minutes', '120 minutes', 1],
    ['Which country hosted the 2018 World Cup?', 'Russia', 'Qatar', 'Brazil', 'Germany', 1],
    ['VAR stands for…', 'Video Assistant Referee', 'Visual Action Review', 'Video Action Replay', 'Verified Assist Rule', 1]
  ] },
  { id: 'olympics', name: 'Olympics', cat: 'Sport', hue: 'amber', ic: 'rings', q: [
    ['How many rings in the Olympic logo?', '5', '4', '6', '7', 1],
    ['Most Olympic medals ever (individual)?', 'Michael Phelps', 'Usain Bolt', 'Larisa Latynina', 'Carl Lewis', 1],
    ['City of the 2024 Summer Olympics?', 'Paris', 'Los Angeles', 'Tokyo', 'Brisbane', 1],
    ['Ancient Olympics began in…', 'Greece', 'Italy', 'Egypt', 'Turkey', 1],
    ['Usain Bolt’s 100 m world record?', '9.58 s', '9.63 s', '9.69 s', '9.72 s', 2],
    ['The 2020 Summer Games were held in…', 'Tokyo', 'Beijing', 'Seoul', 'Rio', 1],
    ['Slovenian ski jumper with Olympic gold in 2018 (team) & 2022?', 'Ursa Bogataj', 'Peter Prevc', 'Tina Maze', 'Nika Križnar', 3],
    ['Which sport debuted at Tokyo 2020?', 'Skateboarding', 'Golf', 'Rugby sevens', 'Triathlon', 2],
    ['Winter Olympics 2026 host?', 'Milan–Cortina', 'Salt Lake City', 'Sapporo', 'Innsbruck', 2],
    ['The marathon distance is about…', '42.2 km', '40 km', '45 km', '38.5 km', 1],
    ['Olympic flame is lit at…', 'Olympia', 'Athens', 'Sparta', 'Delphi', 2],
    ['Gold medals are mostly made of…', 'Silver', 'Gold', 'Bronze', 'Copper', 3]
  ] },
  { id: 'movies', name: 'Movies', cat: 'Film & TV', hue: 'coral', ic: 'film', q: [
    ['Director of “Jurassic Park”?', 'Steven Spielberg', 'James Cameron', 'George Lucas', 'Ridley Scott', 1],
    ['Highest-grossing film of all time (not adjusted)?', 'Avatar', 'Avengers: Endgame', 'Titanic', 'Star Wars: The Force Awakens', 2],
    ['“I’ll be back” is said by…', 'The Terminator', 'Rambo', 'Rocky', 'RoboCop', 1],
    ['Which film won Best Picture for 2023 (Oscars 2024)?', 'Oppenheimer', 'Barbie', 'Poor Things', 'Killers of the Flower Moon', 2],
    ['Hogwarts appears in which series?', 'Harry Potter', 'Narnia', 'Lord of the Rings', 'Percy Jackson', 1],
    ['Toy Story was made by…', 'Pixar', 'DreamWorks', 'Illumination', 'Blue Sky', 1],
    ['The ship in “Titanic” sank in…', '1912', '1905', '1921', '1898', 1],
    ['Who plays Jack Sparrow?', 'Johnny Depp', 'Orlando Bloom', 'Brad Pitt', 'Jude Law', 1],
    ['“Parasite” (Best Picture) is from…', 'South Korea', 'Japan', 'China', 'Thailand', 2],
    ['Fictional metal in Wakanda?', 'Vibranium', 'Adamantium', 'Mithril', 'Unobtanium', 2],
    ['Composer of the “Star Wars” score?', 'John Williams', 'Hans Zimmer', 'Howard Shore', 'Danny Elfman', 2],
    ['First feature-length animated film by Disney?', 'Snow White', 'Pinocchio', 'Bambi', 'Fantasia', 2]
  ] },
  { id: 'tv', name: 'TV Series', cat: 'Film & TV', hue: 'violet', ic: 'tv', q: [
    ['Coffee shop in “Friends”?', 'Central Perk', 'Monk’s Café', 'Luke’s Diner', 'The Max', 1],
    ['Walter White is the lead in…', 'Breaking Bad', 'Ozark', 'Narcos', 'Dexter', 1],
    ['Westeros is the setting of…', 'Game of Thrones', 'The Witcher', 'Vikings', 'The Last Kingdom', 1],
    ['Town in “Stranger Things”?', 'Hawkins', 'Riverdale', 'Twin Peaks', 'Sunnydale', 1],
    ['Paper company in the US “The Office”?', 'Dunder Mifflin', 'Wernham Hogg', 'Initech', 'Vandelay', 1],
    ['How many Friends are main characters?', '6', '5', '7', '4', 1],
    ['“Squid Game” is from…', 'South Korea', 'Japan', 'China', 'Taiwan', 1],
    ['Sherlock (2010) starred…', 'Benedict Cumberbatch', 'Tom Hiddleston', 'Matt Smith', 'David Tennant', 1],
    ['Family name in “Succession”?', 'Roy', 'Crawley', 'Dutton', 'Byrde', 2],
    ['Show with the Upside Down?', 'Stranger Things', 'Dark', 'Lost', 'The OA', 1],
    ['Doctor Who travels in the…', 'TARDIS', 'DeLorean', 'Enterprise', 'Millennium Falcon', 1],
    ['“Winter is coming” is the motto of House…', 'Stark', 'Lannister', 'Targaryen', 'Baratheon', 2]
  ] },
  { id: 'pop', name: 'Pop Music', cat: 'Music', hue: 'pink', ic: 'mic', q: [
    ['“Bad Guy” singer?', 'Billie Eilish', 'Dua Lipa', 'Ariana Grande', 'Lorde', 1],
    ['“Shape of You” singer?', 'Ed Sheeran', 'Sam Smith', 'Shawn Mendes', 'Harry Styles', 1],
    ['Queen’s lead singer?', 'Freddie Mercury', 'David Bowie', 'Elton John', 'Brian May', 1],
    ['“Blinding Lights” is by…', 'The Weeknd', 'Drake', 'Bruno Mars', 'Post Malone', 1],
    ['Taylor Swift’s 2014 album named after a year?', '1989', '1999', '1979', '2001', 2],
    ['Eurovision 2024 winner?', 'Nemo (Switzerland)', 'Baby Lasagna (Croatia)', 'Loreen (Sweden)', 'Måneskin (Italy)', 2],
    ['ABBA won Eurovision with…', 'Waterloo', 'Dancing Queen', 'Mamma Mia', 'SOS', 1],
    ['Beyoncé was in which group?', 'Destiny’s Child', 'TLC', 'Spice Girls', 'En Vogue', 1],
    ['“Rolling in the Deep” singer?', 'Adele', 'Amy Winehouse', 'Duffy', 'Florence Welch', 1],
    ['K-pop group behind “Dynamite”?', 'BTS', 'BLACKPINK', 'EXO', 'TWICE', 1],
    ['Lady Gaga’s debut single?', 'Just Dance', 'Poker Face', 'Bad Romance', 'Paparazzi', 3],
    ['How many members in The Beatles?', '4', '5', '3', '6', 1]
  ] },
  { id: 'retro', name: '80s & 90s', cat: 'Music', hue: 'amber', ic: 'cassette', q: [
    ['“Thriller” is by…', 'Michael Jackson', 'Prince', 'Madonna', 'Lionel Richie', 1],
    ['Nirvana’s singer?', 'Kurt Cobain', 'Eddie Vedder', 'Chris Cornell', 'Layne Staley', 1],
    ['“Wannabe” (1996) is by…', 'Spice Girls', 'All Saints', 'B*Witched', 'Bananarama', 1],
    ['Year the Berlin Wall fell?', '1989', '1987', '1991', '1985', 1],
    ['Handheld console Nintendo launched in 1989?', 'Game Boy', 'Game Gear', 'Lynx', 'Virtual Boy', 1],
    ['“Like a Prayer” singer?', 'Madonna', 'Cyndi Lauper', 'Whitney Houston', 'Janet Jackson', 1],
    ['“Smells Like Teen Spirit” year?', '1991', '1993', '1989', '1995', 2],
    ['Sitcom “The Fresh Prince of Bel-Air” starred…', 'Will Smith', 'Eddie Murphy', 'Chris Rock', 'Martin Lawrence', 1],
    ['Toy craze of 1996 that needed feeding?', 'Tamagotchi', 'Furby', 'Pokémon cards', 'Beanie Babies', 2],
    ['Band behind “Take On Me”?', 'a-ha', 'Duran Duran', 'Europe', 'Roxette', 1],
    ['Slovenia became independent in…', '1991', '1989', '1992', '1995', 1],
    ['Film with “Hasta la vista, baby” (1991)?', 'Terminator 2', 'Total Recall', 'Predator', 'RoboCop', 2]
  ] },
  { id: 'history', name: 'History', cat: 'History', hue: 'amber', ic: 'column', q: [
    ['First President of the USA?', 'George Washington', 'Thomas Jefferson', 'Abraham Lincoln', 'John Adams', 1],
    ['World War II ended in…', '1945', '1944', '1946', '1939', 1],
    ['Who built Machu Picchu?', 'The Inca', 'The Maya', 'The Aztecs', 'The Olmecs', 1],
    ['The Magna Carta was signed in…', '1215', '1066', '1415', '1314', 2],
    ['Ancient wonder in Alexandria?', 'The Lighthouse', 'The Colossus', 'The Hanging Gardens', 'The Mausoleum', 2],
    ['First woman to win a Nobel Prize?', 'Marie Curie', 'Ada Lovelace', 'Rosalind Franklin', 'Florence Nightingale', 1],
    ['Year of the French Revolution’s start?', '1789', '1776', '1799', '1815', 1],
    ['Roman emperor who made Christianity legal?', 'Constantine', 'Nero', 'Augustus', 'Caligula', 2],
    ['Napoleon was finally defeated at…', 'Waterloo', 'Austerlitz', 'Leipzig', 'Trafalgar', 1],
    ['The Titanic’s maiden voyage started in…', 'Southampton', 'Liverpool', 'Belfast', 'New York', 2],
    ['Slovenia joined the EU in…', '2004', '2007', '2001', '1995', 1],
    ['Who painted the Sistine Chapel ceiling?', 'Michelangelo', 'Raphael', 'Leonardo', 'Donatello', 1]
  ] },
  { id: 'inventions', name: 'Inventions', cat: 'Science', hue: 'blue', ic: 'bulb', q: [
    ['Who invented the telephone (patent 1876)?', 'Alexander Graham Bell', 'Thomas Edison', 'Nikola Tesla', 'Guglielmo Marconi', 1],
    ['The World Wide Web was invented by…', 'Tim Berners-Lee', 'Bill Gates', 'Steve Jobs', 'Vint Cerf', 1],
    ['Penicillin was discovered by…', 'Alexander Fleming', 'Louis Pasteur', 'Robert Koch', 'Joseph Lister', 1],
    ['First iPhone came out in…', '2007', '2005', '2008', '2010', 1],
    ['Printing press inventor (c. 1440)?', 'Johannes Gutenberg', 'Leonardo da Vinci', 'Galileo', 'Martin Luther', 1],
    ['The Wright brothers flew in…', '1903', '1899', '1910', '1914', 2],
    ['Dynamite was invented by…', 'Alfred Nobel', 'Marie Curie', 'James Watt', 'Henry Ford', 1],
    ['Slovenian-born engineer of the rotating space station concept?', 'Herman Potočnik Noordung', 'Jurij Vega', 'Janez Puh', 'Jožef Stefan', 3],
    ['QWERTY first appeared on…', 'Typewriters', 'Computers', 'Telegraphs', 'Phones', 2],
    ['Who is known for the alternating current system?', 'Nikola Tesla', 'Thomas Edison', 'Michael Faraday', 'Ohm', 1],
    ['The first programmable computer pioneer (Analytical Engine notes)?', 'Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Hedy Lamarr', 2],
    ['Velcro was inspired by…', 'Burrs', 'Spider silk', 'Geckos', 'Seashells', 2]
  ] },
  { id: 'food', name: 'Food & Drink', cat: 'Lifestyle', hue: 'coral', ic: 'cup', q: [
    ['Main ingredient of guacamole?', 'Avocado', 'Tomato', 'Lime', 'Pepper', 1],
    ['Sushi originally comes from…', 'Japan', 'China', 'Korea', 'Thailand', 1],
    ['Most expensive spice by weight?', 'Saffron', 'Vanilla', 'Cardamom', 'Cinnamon', 1],
    ['Potica is a traditional cake from…', 'Slovenia', 'Poland', 'Austria', 'Hungary', 1],
    ['Espresso + steamed milk + foam =', 'Cappuccino', 'Americano', 'Ristretto', 'Affogato', 1],
    ['Feta cheese is from…', 'Greece', 'Italy', 'Turkey', 'France', 1],
    ['Paella is a dish from…', 'Spain', 'Portugal', 'Mexico', 'Italy', 1],
    ['Which nut is used in marzipan?', 'Almond', 'Hazelnut', 'Walnut', 'Pistachio', 1],
    ['Champagne must come from…', 'France', 'Italy', 'Spain', 'Any country', 1],
    ['Kimchi is mainly fermented…', 'Cabbage', 'Rice', 'Soy beans', 'Fish', 1],
    ['Hottest of these peppers?', 'Carolina Reaper', 'Jalapeño', 'Habanero', 'Cayenne', 2],
    ['Tiramisu contains…', 'Mascarpone', 'Ricotta', 'Feta', 'Brie', 2]
  ] },
  { id: 'art', name: 'Art', cat: 'Culture', hue: 'pink', ic: 'brush', q: [
    ['Who painted the Mona Lisa?', 'Leonardo da Vinci', 'Michelangelo', 'Raphael', 'Botticelli', 1],
    ['“The Starry Night” is by…', 'Vincent van Gogh', 'Claude Monet', 'Paul Cézanne', 'Edvard Munch', 1],
    ['“The Scream” is by…', 'Edvard Munch', 'Gustav Klimt', 'Egon Schiele', 'Francis Bacon', 1],
    ['Where is the Mona Lisa displayed?', 'The Louvre', 'Uffizi', 'Prado', 'Rijksmuseum', 1],
    ['Picasso co-founded which movement?', 'Cubism', 'Impressionism', 'Surrealism', 'Pop Art', 1],
    ['“The Persistence of Memory” (melting clocks)?', 'Salvador Dalí', 'René Magritte', 'Joan Miró', 'Max Ernst', 1],
    ['Andy Warhol painted cans of…', 'Soup', 'Beans', 'Paint', 'Cola', 1],
    ['“Girl with a Pearl Earring” painter?', 'Johannes Vermeer', 'Rembrandt', 'Rubens', 'Van Eyck', 2],
    ['Slovenian architect of the Ljubljana Triple Bridge?', 'Jože Plečnik', 'Max Fabiani', 'Ivan Vurnik', 'Edvard Ravnikar', 2],
    ['Monet is linked to which movement?', 'Impressionism', 'Baroque', 'Cubism', 'Dada', 1],
    ['“The Kiss” (gold leaf) is by…', 'Gustav Klimt', 'Auguste Rodin', 'Egon Schiele', 'Alphonse Mucha', 2],
    ['Statue of David sculptor?', 'Michelangelo', 'Bernini', 'Donatello', 'Canova', 1]
  ] },
  { id: 'books', name: 'Literature', cat: 'Culture', hue: 'blue', ic: 'book', q: [
    ['Who wrote “1984”?', 'George Orwell', 'Aldous Huxley', 'Ray Bradbury', 'H. G. Wells', 1],
    ['“Romeo and Juliet” author?', 'William Shakespeare', 'Christopher Marlowe', 'Charles Dickens', 'John Milton', 1],
    ['Sherlock Holmes was created by…', 'Arthur Conan Doyle', 'Agatha Christie', 'Edgar Allan Poe', 'Wilkie Collins', 1],
    ['“Pride and Prejudice” author?', 'Jane Austen', 'Charlotte Brontë', 'Emily Brontë', 'George Eliot', 1],
    ['Slovenia’s national poet?', 'France Prešeren', 'Ivan Cankar', 'Srečko Kosovel', 'Oton Župančič', 1],
    ['“One Hundred Years of Solitude” author?', 'Gabriel García Márquez', 'Jorge Luis Borges', 'Pablo Neruda', 'Isabel Allende', 2],
    ['The Hobbit’s hero?', 'Bilbo Baggins', 'Frodo Baggins', 'Samwise Gamgee', 'Gandalf', 1],
    ['“Don Quixote” author?', 'Miguel de Cervantes', 'Lope de Vega', 'Federico García Lorca', 'Dante', 1],
    ['Who wrote “The Little Prince”?', 'Antoine de Saint-Exupéry', 'Jules Verne', 'Victor Hugo', 'Albert Camus', 1],
    ['“Moby-Dick” is a…', 'Whale', 'Shark', 'Ship', 'Captain', 1],
    ['“War and Peace” author?', 'Leo Tolstoy', 'Fyodor Dostoevsky', 'Anton Chekhov', 'Ivan Turgenev', 1],
    ['Hercule Poirot is from…', 'Belgium', 'France', 'Switzerland', 'Luxembourg', 2]
  ] },
  { id: 'games', name: 'Video Games', cat: 'Games', hue: 'violet', ic: 'pad', q: [
    ['Mario’s brother?', 'Luigi', 'Wario', 'Toad', 'Yoshi', 1],
    ['Best-selling game of all time?', 'Minecraft', 'Tetris', 'GTA V', 'Wii Sports', 2],
    ['Link is the hero of…', 'The Legend of Zelda', 'Final Fantasy', 'Metroid', 'Kingdom Hearts', 1],
    ['Company behind PlayStation?', 'Sony', 'Nintendo', 'Microsoft', 'Sega', 1],
    ['Sonic is a…', 'Hedgehog', 'Fox', 'Echidna', 'Armadillo', 1],
    ['Pac-Man first released in…', '1980', '1985', '1978', '1983', 2],
    ['“Victory Royale” is from…', 'Fortnite', 'PUBG', 'Apex Legends', 'Warzone', 1],
    ['Creeper is an enemy in…', 'Minecraft', 'Terraria', 'Roblox', 'Fortnite', 1],
    ['Tetris was created in the…', 'Soviet Union', 'Japan', 'USA', 'UK', 2],
    ['Pikachu’s type?', 'Electric', 'Fire', 'Normal', 'Psychic', 1],
    ['Nintendo console released 2017?', 'Switch', 'Wii U', 'GameCube', '3DS', 1],
    ['Lara Croft’s series?', 'Tomb Raider', 'Uncharted', 'Prince of Persia', 'Hitman', 1]
  ] },
  { id: 'science', name: 'Science', cat: 'Science', hue: 'mint', ic: 'atom', q: [
    ['Chemical symbol for gold?', 'Au', 'Ag', 'Gd', 'Go', 1],
    ['Water boils at sea level at…', '100 °C', '90 °C', '110 °C', '120 °C', 1],
    ['H₂O is…', 'Water', 'Hydrogen peroxide', 'Salt', 'Ozone', 1],
    ['Speed of light is about…', '300,000 km/s', '30,000 km/s', '3,000 km/s', '3 million km/s', 2],
    ['Most abundant gas in Earth’s air?', 'Nitrogen', 'Oxygen', 'Carbon dioxide', 'Argon', 1],
    ['Who proposed the theory of relativity?', 'Albert Einstein', 'Isaac Newton', 'Niels Bohr', 'Stephen Hawking', 1],
    ['pH of pure water?', '7', '0', '14', '5', 1],
    ['Lightest element?', 'Hydrogen', 'Helium', 'Lithium', 'Carbon', 1],
    ['Slovenian physicist of the Stefan–Boltzmann law?', 'Jožef Stefan', 'Jurij Vega', 'Friderik Pregl', 'Herman Potočnik', 2],
    ['DNA shape?', 'Double helix', 'Single strand', 'Triple ring', 'Square lattice', 1],
    ['Which planet’s gravity is strongest?', 'Jupiter', 'Saturn', 'Earth', 'Neptune', 2],
    ['Absolute zero in Celsius?', '−273.15 °C', '−100 °C', '−459.67 °C', '−200 °C', 2]
  ] },
  { id: 'words', name: 'Words & Languages', cat: 'Culture', hue: 'amber', ic: 'abc', q: [
    ['“Hello” in Spanish?', 'Hola', 'Bonjour', 'Ciao', 'Hallo', 1],
    ['Most spoken native language?', 'Mandarin Chinese', 'English', 'Spanish', 'Hindi', 1],
    ['How many letters in the English alphabet?', '26', '24', '28', '25', 1],
    ['“Merci” means…', 'Thank you', 'Please', 'Sorry', 'Goodbye', 1],
    ['Slovene has a grammatical number called…', 'Dual', 'Trial', 'Paucal', 'Collective', 2],
    ['Opposite of “ancient”?', 'Modern', 'Old', 'Antique', 'Historic', 1],
    ['Which language has the word “Kindergarten”?', 'German', 'Dutch', 'Danish', 'Swedish', 1],
    ['A word that reads the same backwards is a…', 'Palindrome', 'Anagram', 'Homonym', 'Acronym', 1],
    ['“Arigatō” is Japanese for…', 'Thank you', 'Hello', 'Goodbye', 'Yes', 1],
    ['Official languages of Switzerland?', '4', '2', '3', '5', 2],
    ['“Laser” is originally an…', 'Acronym', 'Onomatopoeia', 'Loanword', 'Brand name', 2],
    ['Esperanto was created by…', 'L. L. Zamenhof', 'J. R. R. Tolkien', 'Noam Chomsky', 'Johann Schleyer', 3]
  ] },
  { id: 'europe', name: 'Europe', cat: 'Geography', hue: 'blue', ic: 'flag', q: [
    ['Currency of Slovenia?', 'Euro', 'Tolar', 'Kuna', 'Forint', 1],
    ['Which country is NOT in the EU?', 'Norway', 'Austria', 'Croatia', 'Finland', 1],
    ['EU Parliament seat (official)?', 'Strasbourg', 'Brussels', 'Luxembourg', 'Geneva', 2],
    ['Lake Bled is in…', 'Slovenia', 'Austria', 'Switzerland', 'Italy', 1],
    ['Country shaped like a boot?', 'Italy', 'Greece', 'Portugal', 'Croatia', 1],
    ['How many countries border Slovenia?', '4', '3', '5', '6', 1],
    ['Capital of Croatia?', 'Zagreb', 'Split', 'Rijeka', 'Zadar', 1],
    ['Which city has the Atomium?', 'Brussels', 'Amsterdam', 'Vienna', 'Copenhagen', 2],
    ['Most populous EU country?', 'Germany', 'France', 'Italy', 'Spain', 1],
    ['The Postojna Cave is in…', 'Slovenia', 'Croatia', 'Bosnia', 'Montenegro', 1],
    ['Which country has the most UNESCO sites?', 'Italy', 'France', 'Spain', 'Germany', 2],
    ['Language of Malta besides English?', 'Maltese', 'Italian', 'Arabic', 'Greek', 2]
  ] },
  /* audio topics: tunes are synthesised in the browser (public-domain melodies) */
  { id: 'classical', name: 'Classical Tunes', cat: 'Music', hue: 'pink', ic: 'note', audio: true, q: [
    ['Name the piece', 'Ode to Joy', 'Für Elise', 'Canon in D', 'Swan Lake', 1, 'ode'],
    ['Name the piece', 'Für Elise', 'Moonlight Sonata', 'Turkish March', 'Ode to Joy', 1, 'elise'],
    ['Name the piece', 'In the Hall of the Mountain King', 'Morning Mood', 'Ride of the Valkyries', 'Danse Macabre', 2, 'hall'],
    ['Name the piece', 'Eine kleine Nachtmusik', 'The Four Seasons', 'Turkish March', 'Radetzky March', 2, 'nacht'],
    ['Name the piece', 'Can-can (Infernal Galop)', 'William Tell Overture', 'Radetzky March', 'Blue Danube', 2, 'cancan'],
    ['Name the piece', 'Morning Mood', 'Swan Lake', 'Clair de lune', 'Gymnopédie No. 1', 2, 'morning'],
    ['Name the piece', 'Habanera (Carmen)', 'Toreador Song', 'La donna è mobile', 'Nessun dorma', 3, 'habanera'],
    ['Name the piece', 'Brahms’ Lullaby', 'Silent Night', 'Ave Maria', 'Greensleeves', 1, 'lullaby'],
    ['Name the piece', 'Wedding March (Mendelssohn)', 'Bridal Chorus', 'Pomp and Circumstance', 'Hallelujah', 2, 'wedding'],
    ['Name the piece', 'Turkish March (Mozart)', 'Für Elise', 'Minuet in G', 'Hungarian Dance No. 5', 2, 'turkish']
  ] },
  { id: 'folk', name: 'Folk Tunes', cat: 'Music', hue: 'amber', ic: 'note', audio: true, q: [
    ['Name the tune', 'Twinkle, Twinkle, Little Star', 'Mary Had a Little Lamb', 'Baa, Baa, Black Sheep', 'Frère Jacques', 1, 'twinkle'],
    ['Name the tune', 'Jingle Bells', 'Deck the Halls', 'We Wish You a Merry Christmas', 'Silent Night', 1, 'jingle'],
    ['Name the tune', 'Frère Jacques', 'London Bridge', 'Row, Row, Row Your Boat', 'Old MacDonald', 1, 'jacques'],
    ['Name the tune', 'Happy Birthday', 'For He’s a Jolly Good Fellow', 'Auld Lang Syne', 'Twinkle, Twinkle', 1, 'bday'],
    ['Name the tune', 'Greensleeves', 'Scarborough Fair', 'Danny Boy', 'Amazing Grace', 2, 'green'],
    ['Name the tune', 'Mary Had a Little Lamb', 'Hot Cross Buns', 'Twinkle, Twinkle', 'Three Blind Mice', 1, 'mary'],
    ['Name the tune', 'Oh! Susanna', 'Yankee Doodle', 'Camptown Races', 'Clementine', 3, 'susanna'],
    ['Name the tune', 'Silent Night', 'O Holy Night', 'Jingle Bells', 'Away in a Manger', 1, 'silent'],
    ['Name the tune', 'Amazing Grace', 'Danny Boy', 'Auld Lang Syne', 'Greensleeves', 2, 'grace'],
    ['Name the tune', 'Row, Row, Row Your Boat', 'Frère Jacques', 'London Bridge', 'Pop Goes the Weasel', 1, 'row']
  ] },
  { id: 'flags', name: 'Flags of the World', cat: 'Geography', hue: 'coral', ic: 'flag', q: [
    ['Which country’s flag has a red maple leaf?', 'Canada', 'United States', 'Austria', 'Switzerland', 1],
    ['Which country has a square national flag (besides Vatican City)?', 'Switzerland', 'Austria', 'Denmark', 'Japan', 2],
    ['A red circle on a white background is the flag of…', 'Japan', 'China', 'South Korea', 'Bangladesh', 1],
    ['Which flag shows a cedar tree?', 'Lebanon', 'Cyprus', 'Canada', 'Israel', 2],
    ['How many stars are on the flag of the United States?', '50', '48', '13', '52', 1],
    ['Which country’s flag is not a rectangle?', 'Nepal', 'Bhutan', 'Sri Lanka', 'Vietnam', 2],
    ['The Union Jack appears in the flag of…', 'Australia', 'Canada', 'South Africa', 'India', 1],
    ['Germany’s flag, top to bottom?', 'Black, red, gold', 'Red, white, black', 'Black, gold, red', 'Gold, red, black', 2],
    ['Which country’s national flag shows a dragon?', 'Bhutan', 'China', 'Vietnam', 'Mongolia', 2],
    ['Which flag shows an eagle eating a snake?', 'Mexico', 'Albania', 'Egypt', 'Ecuador', 2],
    ['Blue over yellow, two equal stripes: whose flag?', 'Ukraine', 'Sweden', 'Romania', 'Kazakhstan', 1],
    ['Which flag has Mount Triglav in its coat of arms?', 'Slovenia', 'Slovakia', 'Croatia', 'Serbia', 1],
    /* photo questions: q[6] = { type: 'photo' (image only) | 'photo_text' (image + question), img: key or URL, alt } */
    ['', 'Japan', 'South Korea', 'Bangladesh', 'China', 1, { type: 'photo', img: 'flag_jp', alt: 'White flag with a red circle' }],
    ['', 'Ireland', 'Italy', 'Ivory Coast', 'India', 2, { type: 'photo', img: 'flag_ie', alt: 'Green, white and orange vertical stripes' }],
    ['', 'Belgium', 'Germany', 'Romania', 'Chad', 2, { type: 'photo', img: 'flag_be', alt: 'Black, yellow and red vertical stripes' }],
    ['', 'Sweden', 'Norway', 'Finland', 'Denmark', 1, { type: 'photo', img: 'flag_se', alt: 'Yellow cross on blue' }],
    ['', 'Norway', 'Iceland', 'Denmark', 'Sweden', 2, { type: 'photo', img: 'flag_no', alt: 'Blue cross edged in white on red' }],
    ['', 'Poland', 'Indonesia', 'Monaco', 'Austria', 2, { type: 'photo', img: 'flag_pl', alt: 'White over red' }],
    ['', 'Netherlands', 'Luxembourg', 'France', 'Russia', 2, { type: 'photo', img: 'flag_nl', alt: 'Red, white and blue horizontal stripes' }],
    ['', 'Greece', 'Uruguay', 'Israel', 'Cyprus', 1, { type: 'photo', img: 'flag_gr', alt: 'Blue and white stripes with a white cross' }],
    ['On which continent is this country?', 'Africa', 'South America', 'Asia', 'Europe', 2, { type: 'photo_text', img: 'flag_ng', alt: 'Green, white, green vertical stripes' }],
    ['Which language is spoken here?', 'Portuguese', 'Spanish', 'French', 'Italian', 1, { type: 'photo_text', img: 'flag_br', alt: 'Green flag with a yellow diamond and blue globe' }],
    ['What is this country’s capital?', 'Rome', 'Milan', 'Naples', 'Turin', 1, { type: 'photo_text', img: 'flag_it', alt: 'Green, white and red vertical stripes' }],
    ['Which sea borders this country?', 'Black Sea', 'Baltic Sea', 'Caspian Sea', 'Adriatic Sea', 2, { type: 'photo_text', img: 'flag_ua', alt: 'Blue over yellow' }],
    ['What is this country’s capital?', 'Berlin', 'Munich', 'Hamburg', 'Frankfurt', 1, { type: 'photo_text', img: 'flag_de', alt: 'Black, red and gold horizontal stripes' }],
    ['Which country is its eastern neighbour?', 'Russia', 'Sweden', 'Estonia', 'Norway', 2, { type: 'photo_text', img: 'flag_fi', alt: 'Blue cross on white' }]
  ] },
  { id: 'rivers', name: 'Rivers & Lakes', cat: 'Geography', hue: 'blue', ic: 'globe', q: [
    ['Longest river in Africa?', 'Nile', 'Congo', 'Niger', 'Zambezi', 1],
    ['Which river flows through Paris?', 'Seine', 'Loire', 'Rhône', 'Thames', 1],
    ['Deepest lake in the world?', 'Lake Baikal', 'Lake Tanganyika', 'Caspian Sea', 'Lake Superior', 2],
    ['Which river carries the most water?', 'Amazon', 'Nile', 'Yangtze', 'Mississippi', 1],
    ['Lake Bled is in…', 'Slovenia', 'Austria', 'Switzerland', 'Italy', 1],
    ['Which river flows through Vienna, Budapest and Belgrade?', 'Danube', 'Rhine', 'Elbe', 'Sava', 1],
    ['Largest freshwater lake by surface area?', 'Lake Superior', 'Lake Victoria', 'Lake Baikal', 'Lake Huron', 2],
    ['Victoria Falls lie on which river?', 'Zambezi', 'Nile', 'Congo', 'Limpopo', 2],
    ['Which river runs through London?', 'Thames', 'Severn', 'Avon', 'Mersey', 1],
    ['Lake Titicaca lies between Peru and…', 'Bolivia', 'Chile', 'Ecuador', 'Argentina', 2],
    ['The Ganges is sacred in…', 'Hinduism', 'Buddhism', 'Sikhism', 'Jainism', 1],
    ['Longest river in Europe?', 'Volga', 'Danube', 'Rhine', 'Dnieper', 2]
  ] },
  { id: 'islands', name: 'Islands', cat: 'Geography', hue: 'mint', ic: 'globe', q: [
    ['Largest island in the world (not a continent)?', 'Greenland', 'New Guinea', 'Borneo', 'Madagascar', 1],
    ['Sicily belongs to…', 'Italy', 'Greece', 'Malta', 'Spain', 1],
    ['Which large island lies off the southeast coast of Africa?', 'Madagascar', 'Sri Lanka', 'Borneo', 'Cuba', 1],
    ['Bali is part of…', 'Indonesia', 'Thailand', 'Philippines', 'Malaysia', 1],
    ['Corsica belongs to…', 'France', 'Italy', 'Spain', 'Greece', 1],
    ['Honolulu is on which Hawaiian island?', 'Oʻahu', 'Maui', 'Kauaʻi', 'The Big Island', 2],
    ['Largest Croatian island?', 'Krk', 'Hvar', 'Brač', 'Korčula', 3],
    ['Tasmania is a state of…', 'Australia', 'New Zealand', 'Indonesia', 'Papua New Guinea', 1],
    ['The Galápagos Islands belong to…', 'Ecuador', 'Peru', 'Chile', 'Colombia', 2],
    ['Which island country is called the land of fire and ice?', 'Iceland', 'Japan', 'New Zealand', 'Greenland', 1],
    ['Capital of Cuba?', 'Havana', 'Santiago de Cuba', 'Varadero', 'Kingston', 1],
    ['How many main islands make up Japan?', '4', '3', '6', '9', 2]
  ] },
  { id: 'mountains', name: 'Mountains', cat: 'Geography', hue: 'violet', ic: 'mountain', q: [
    ['Highest mountain in the world?', 'Mount Everest', 'K2', 'Kangchenjunga', 'Lhotse', 1],
    ['Highest mountain in Slovenia?', 'Triglav', 'Grintovec', 'Stol', 'Mangart', 1],
    ['Highest mountain in Africa?', 'Kilimanjaro', 'Mount Kenya', 'Mount Elbrus', 'Ras Dashen', 1],
    ['The Matterhorn sits on the border of Switzerland and…', 'Italy', 'France', 'Austria', 'Germany', 2],
    ['Highest peak in the Alps?', 'Mont Blanc', 'Matterhorn', 'Monte Rosa', 'Grossglockner', 1],
    ['Which range is the traditional border between Europe and Asia?', 'Ural Mountains', 'Carpathians', 'Alps', 'Pyrenees', 1],
    ['Mount Fuji is on which island?', 'Honshu', 'Hokkaido', 'Kyushu', 'Shikoku', 2],
    ['Highest mountain in South America?', 'Aconcagua', 'Chimborazo', 'Huascarán', 'Ojos del Salado', 2],
    ['K2 lies on the border of Pakistan and…', 'China', 'India', 'Nepal', 'Afghanistan', 2],
    ['Highest mountain in North America?', 'Denali', 'Mount Logan', 'Mount Whitney', 'Mount Rainier', 2],
    ['The Pyrenees separate France and…', 'Spain', 'Italy', 'Portugal', 'Switzerland', 1],
    ['Mount Olympus, home of the Greek gods, is in…', 'Greece', 'Turkey', 'Cyprus', 'Italy', 1]
  ] },
  { id: 'usstates', name: 'US States', cat: 'Geography', hue: 'coral', ic: 'flag', q: [
    ['Largest US state by area?', 'Alaska', 'Texas', 'California', 'Montana', 1],
    ['Which state is the Sunshine State?', 'Florida', 'California', 'Hawaii', 'Arizona', 1],
    ['Capital of California?', 'Sacramento', 'Los Angeles', 'San Francisco', 'San Diego', 2],
    ['Which is the Lone Star State?', 'Texas', 'Nevada', 'Arizona', 'Oklahoma', 1],
    ['Las Vegas is in…', 'Nevada', 'Arizona', 'Utah', 'California', 1],
    ['Which state joined last, in 1959?', 'Hawaii', 'Alaska', 'Arizona', 'New Mexico', 2],
    ['Capital of New York State?', 'Albany', 'New York City', 'Buffalo', 'Syracuse', 2],
    ['Mount Rushmore is in…', 'South Dakota', 'North Dakota', 'Wyoming', 'Montana', 2],
    ['Which state has the most people?', 'California', 'Texas', 'Florida', 'New York', 1],
    ['The Grand Canyon is mainly in…', 'Arizona', 'Utah', 'Colorado', 'Nevada', 1],
    ['How many US states are there?', '50', '48', '51', '52', 1],
    ['Which state is famous for potatoes?', 'Idaho', 'Iowa', 'Ohio', 'Maine', 2]
  ] },
  { id: 'landmarks', name: 'Famous Landmarks', cat: 'Geography', hue: 'amber', ic: 'column', q: [
    ['The Eiffel Tower is in…', 'Paris', 'Lyon', 'Brussels', 'Marseille', 1],
    ['Machu Picchu is in…', 'Peru', 'Bolivia', 'Ecuador', 'Mexico', 1],
    ['The Taj Mahal was built as a…', 'Tomb', 'Palace', 'Temple', 'Fortress', 2],
    ['Where is the Colosseum?', 'Rome', 'Athens', 'Naples', 'Istanbul', 1],
    ['Christ the Redeemer overlooks…', 'Rio de Janeiro', 'São Paulo', 'Lisbon', 'Buenos Aires', 1],
    ['The Sagrada Família is in…', 'Barcelona', 'Madrid', 'Seville', 'Valencia', 1],
    ['Petra, the rose-red city, is in…', 'Jordan', 'Egypt', 'Israel', 'Lebanon', 2],
    ['The Acropolis stands above…', 'Athens', 'Rome', 'Thessaloniki', 'Sparta', 1],
    ['Angkor Wat is in…', 'Cambodia', 'Thailand', 'Laos', 'Vietnam', 2],
    ['Which landmark was a gift from France to the USA?', 'Statue of Liberty', 'Golden Gate Bridge', 'Liberty Bell', 'Washington Monument', 1],
    ['Neuschwanstein Castle is in…', 'Germany', 'Austria', 'Switzerland', 'Czechia', 2],
    ['Who designed Ljubljana’s Triple Bridge?', 'Jože Plečnik', 'Max Fabiani', 'Ivan Vurnik', 'Ivan Grohar', 2]
  ] },
  { id: 'chemistry', name: 'Chemistry', cat: 'Science', hue: 'mint', ic: 'atom', q: [
    ['Chemical symbol for gold?', 'Au', 'Ag', 'Gd', 'Go', 1],
    ['H₂O is…', 'Water', 'Hydrogen peroxide', 'Salt', 'Oxygen', 1],
    ['Most abundant gas in Earth’s air?', 'Nitrogen', 'Oxygen', 'Carbon dioxide', 'Argon', 1],
    ['The symbol Fe stands for…', 'Iron', 'Fluorine', 'Lead', 'Tin', 1],
    ['pH of pure water?', '7', '0', '5', '14', 1],
    ['Which element has atomic number 1?', 'Hydrogen', 'Helium', 'Oxygen', 'Carbon', 1],
    ['Table salt is sodium and…', 'Chlorine', 'Calcium', 'Carbon', 'Potassium', 1],
    ['Which gas do plants take from the air?', 'Carbon dioxide', 'Oxygen', 'Nitrogen', 'Hydrogen', 1],
    ['Who published the periodic table in 1869?', 'Dmitri Mendeleev', 'Marie Curie', 'Antoine Lavoisier', 'John Dalton', 2],
    ['Only metal that is liquid at room temperature?', 'Mercury', 'Gallium', 'Lead', 'Sodium', 2],
    ['Diamonds are made of…', 'Carbon', 'Silicon', 'Quartz', 'Calcium', 1],
    ['Noble gas that glows red-orange in signs?', 'Neon', 'Argon', 'Helium', 'Xenon', 2]
  ] },
  { id: 'physics', name: 'Physics', cat: 'Science', hue: 'blue', ic: 'atom', q: [
    ['Unit of electrical resistance?', 'Ohm', 'Volt', 'Ampere', 'Watt', 1],
    ['Speed of light, roughly, in km per second?', '300,000', '30,000', '3,000,000', '150,000', 2],
    ['Who developed the theory of relativity?', 'Albert Einstein', 'Isaac Newton', 'Niels Bohr', 'Max Planck', 1],
    ['Unit of force?', 'Newton', 'Joule', 'Pascal', 'Watt', 1],
    ['Sound cannot travel through…', 'A vacuum', 'Water', 'Steel', 'Air', 1],
    ['A prism splits white light into…', 'A spectrum of colours', 'Heat', 'Sound waves', 'Shadows', 1],
    ['Absolute zero is about…', '−273 °C', '−100 °C', '−459 °C', '0 °C', 2],
    ['Which visible colour has the longest wavelength?', 'Red', 'Violet', 'Green', 'Blue', 2],
    ['In E = mc², c stands for…', 'The speed of light', 'Charge', 'Constant mass', 'Current', 2],
    ['Unit of power?', 'Watt', 'Joule', 'Volt', 'Hertz', 1],
    ['Who described gravity after, legend says, a falling apple?', 'Isaac Newton', 'Galileo Galilei', 'Johannes Kepler', 'Nikola Tesla', 1],
    ['Nikola Tesla championed which kind of current?', 'Alternating current', 'Direct current', 'Static electricity', 'Magnetic current', 2]
  ] },
  { id: 'dinosaurs', name: 'Dinosaurs', cat: 'Science', hue: 'mint', ic: 'paw', q: [
    ['Which name means “tyrant lizard king”?', 'Tyrannosaurus rex', 'Velociraptor', 'Allosaurus', 'Spinosaurus', 1],
    ['Which dinosaur had three horns on its face?', 'Triceratops', 'Stegosaurus', 'Ankylosaurus', 'Brachiosaurus', 1],
    ['Which dinosaur had large plates along its back?', 'Stegosaurus', 'Triceratops', 'Diplodocus', 'Iguanodon', 1],
    ['The age of the dinosaurs is the…', 'Mesozoic', 'Paleozoic', 'Cenozoic', 'Precambrian', 2],
    ['Non-bird dinosaurs died out about how long ago?', '66 million years', '6 million years', '650 million years', '1 million years', 1],
    ['Which living animals are dinosaurs?', 'Birds', 'Crocodiles', 'Lizards', 'Turtles', 2],
    ['The Jurassic comes right after the…', 'Triassic', 'Cretaceous', 'Permian', 'Devonian', 2],
    ['Which long-necked dinosaur was one of the tallest?', 'Brachiosaurus', 'Velociraptor', 'Pachycephalosaurus', 'Parasaurolophus', 2],
    ['Pterosaurs like Pteranodon were…', 'Flying reptiles, not dinosaurs', 'Early birds', 'Swimming dinosaurs', 'Mammals', 3],
    ['Scientists who study fossils are…', 'Palaeontologists', 'Archaeologists', 'Geologists', 'Zoologists', 1],
    ['Most likely cause of the dinosaur extinction?', 'An asteroid impact', 'A global flood', 'Disease', 'Overhunting', 1],
    ['Which dinosaur had a club on its tail?', 'Ankylosaurus', 'Stegosaurus', 'Triceratops', 'Iguanodon', 2]
  ] },
  { id: 'weather', name: 'Weather & Climate', cat: 'Science', hue: 'blue', ic: 'globe', q: [
    ['Instrument that measures air pressure?', 'Barometer', 'Thermometer', 'Anemometer', 'Hygrometer', 1],
    ['An anemometer measures…', 'Wind speed', 'Rainfall', 'Humidity', 'Temperature', 2],
    ['A strong Atlantic tropical storm is called a…', 'Hurricane', 'Typhoon', 'Monsoon', 'Tornado', 2],
    ['Fluffy “cotton ball” clouds are…', 'Cumulus', 'Cirrus', 'Stratus', 'Nimbostratus', 2],
    ['Highest air temperature officially recorded on Earth?', 'Death Valley, USA', 'Sahara, Libya', 'Lut Desert, Iran', 'Outback, Australia', 3],
    ['Which layer of the atmosphere do we live in?', 'Troposphere', 'Stratosphere', 'Mesosphere', 'Thermosphere', 2],
    ['What makes the sound of thunder?', 'Air heated by lightning expanding', 'Clouds colliding', 'Raindrops freezing', 'Wind hitting mountains', 2],
    ['Main greenhouse gas from burning fossil fuels?', 'Carbon dioxide', 'Oxygen', 'Nitrogen', 'Helium', 1],
    ['Coldest continent?', 'Antarctica', 'Asia', 'Europe', 'North America', 1],
    ['A rainbow forms when sunlight passes through…', 'Raindrops', 'Clouds', 'Snowflakes', 'Dust', 1],
    ['Scale used to rate tornadoes?', 'Enhanced Fujita scale', 'Richter scale', 'Beaufort scale', 'Saffir–Simpson scale', 3],
    ['Scale that describes wind force from 0 to 12?', 'Beaufort scale', 'Richter scale', 'Kelvin scale', 'Mercalli scale', 2]
  ] },
  { id: 'math', name: 'Numbers & Math', cat: 'Science', hue: 'violet', ic: 'abc', q: [
    ['7 × 8 = ?', '56', '54', '48', '64', 1],
    ['Square root of 144?', '12', '14', '11', '16', 1],
    ['Angles in a triangle add up to…', '180°', '360°', '90°', '270°', 1],
    ['π is approximately…', '3.14', '2.72', '1.62', '3.41', 1],
    ['15% of 200?', '30', '15', '20', '35', 1],
    ['A polygon with 8 sides is an…', 'Octagon', 'Hexagon', 'Heptagon', 'Decagon', 1],
    ['Next prime number after 7?', '11', '9', '13', '10', 1],
    ['2 to the power of 10?', '1,024', '1,000', '512', '2,048', 2],
    ['Roman numeral for 50?', 'L', 'C', 'D', 'V', 1],
    ['How many zeros in one million?', '6', '5', '7', '9', 1],
    ['A quarter of 1 is…', '0.25', '0.4', '0.75', '0.14', 1],
    ['Which number is both a square and a cube?', '64', '16', '27', '81', 3]
  ] },
  { id: 'oceans', name: 'Oceans & Sea Life', cat: 'Nature', hue: 'blue', ic: 'paw', q: [
    ['Largest ocean?', 'Pacific', 'Atlantic', 'Indian', 'Arctic', 1],
    ['Largest animal known to have lived?', 'Blue whale', 'Megalodon', 'Whale shark', 'Sperm whale', 1],
    ['Deepest point in the ocean?', 'Mariana Trench', 'Puerto Rico Trench', 'Java Trench', 'Tonga Trench', 1],
    ['How many arms does an octopus have?', '8', '6', '10', '12', 1],
    ['Largest fish?', 'Whale shark', 'Great white shark', 'Basking shark', 'Manta ray', 2],
    ['The Great Barrier Reef lies off…', 'Australia', 'Indonesia', 'Philippines', 'Fiji', 1],
    ['Dolphins breathe through a…', 'Blowhole', 'Gills', 'Fin', 'Skin', 1],
    ['A group of fish swimming together is a…', 'School', 'Pack', 'Herd', 'Flock', 1],
    ['Which seahorse parent carries the babies?', 'The father', 'The mother', 'Both', 'Neither', 2],
    ['The ocean covers about how much of Earth?', '71%', '50%', '61%', '85%', 2],
    ['Very salty “sea” where you float easily?', 'Dead Sea', 'Red Sea', 'Black Sea', 'North Sea', 1],
    ['Which ocean lies between Africa and Australia?', 'Indian Ocean', 'Atlantic Ocean', 'Pacific Ocean', 'Southern Ocean', 1]
  ] },
  { id: 'birds', name: 'Birds', cat: 'Nature', hue: 'amber', ic: 'paw', q: [
    ['Fastest bird in a dive?', 'Peregrine falcon', 'Golden eagle', 'Common swift', 'Albatross', 2],
    ['Largest living bird?', 'Ostrich', 'Emu', 'Albatross', 'Condor', 1],
    ['Which bird is a symbol of peace?', 'Dove', 'Swan', 'Robin', 'Owl', 1],
    ['Flightless bird from New Zealand?', 'Kiwi', 'Emu', 'Dodo', 'Cassowary', 1],
    ['Which bird can fly backwards?', 'Hummingbird', 'Swallow', 'Sparrow', 'Kingfisher', 1],
    ['Penguins live mostly in the…', 'Southern Hemisphere', 'Arctic', 'Northern Hemisphere', 'Sahara', 2],
    ['Bird with the largest wingspan?', 'Wandering albatross', 'Andean condor', 'Bald eagle', 'Pelican', 2],
    ['A baby swan is a…', 'Cygnet', 'Gosling', 'Duckling', 'Eaglet', 2],
    ['National bird of the USA?', 'Bald eagle', 'Turkey', 'Golden eagle', 'Red-tailed hawk', 1],
    ['Which bird lays its eggs in other birds’ nests?', 'Cuckoo', 'Magpie', 'Starling', 'Woodpecker', 2],
    ['Extinct flightless bird from Mauritius?', 'Dodo', 'Moa', 'Great auk', 'Kiwi', 1],
    ['An owl can turn its head about…', '270°', '90°', '180°', '360°', 2]
  ] },
  { id: 'plants', name: 'Plants & Trees', cat: 'Nature', hue: 'mint', ic: 'paw', q: [
    ['How do plants make food from sunlight?', 'Photosynthesis', 'Respiration', 'Fermentation', 'Osmosis', 1],
    ['Green pigment in leaves?', 'Chlorophyll', 'Carotene', 'Melanin', 'Haemoglobin', 1],
    ['Tallest tree species?', 'Coast redwood', 'Giant sequoia', 'Douglas fir', 'Baobab', 2],
    ['Which tree grows acorns?', 'Oak', 'Beech', 'Maple', 'Chestnut', 1],
    ['Vanilla comes from a type of…', 'Orchid', 'Bean plant', 'Lily', 'Palm', 2],
    ['Bamboo is a…', 'Grass', 'Tree', 'Fern', 'Shrub', 2],
    ['Which flower is the Netherlands famous for?', 'Tulip', 'Rose', 'Daffodil', 'Lily', 1],
    ['Cacti store water mainly in their…', 'Stems', 'Spines', 'Flowers', 'Seeds', 2],
    ['Which plant catches insects?', 'Venus flytrap', 'Aloe vera', 'Ivy', 'Fern', 1],
    ['Maple syrup is made from maple…', 'Sap', 'Leaves', 'Seeds', 'Bark', 1],
    ['Coffee beans are the seeds of a…', 'Berry', 'Nut', 'Pod', 'Root', 2],
    ['Edelweiss grows in the…', 'Alps', 'Sahara', 'Amazon', 'Arctic tundra', 1]
  ] },
  { id: 'pets', name: 'Cats & Dogs', cat: 'Nature', hue: 'coral', ic: 'paw', q: [
    ['Smallest dog breed?', 'Chihuahua', 'Pomeranian', 'Yorkshire Terrier', 'Pug', 1],
    ['Sheepdog breed famous on British farms?', 'Border Collie', 'Beagle', 'Dachshund', 'Poodle', 2],
    ['Cats sleep about how many hours a day?', '12–16', '4–6', '8–9', '20–22', 2],
    ['Dalmatian puppies are born…', 'White', 'With black spots', 'Brown', 'Grey', 2],
    ['Which breed has a blue-black tongue?', 'Chow Chow', 'Husky', 'Labrador', 'Boxer', 2],
    ['A cat’s whiskers mainly help it…', 'Sense the space around it', 'Smell', 'Taste', 'Hear', 1],
    ['Which breed was made to hunt badgers?', 'Dachshund', 'Greyhound', 'Bulldog', 'Corgi', 2],
    ['Fastest dog breed?', 'Greyhound', 'Whippet', 'Saluki', 'Border Collie', 1],
    ['Sphynx cats are known for being…', 'Hairless', 'Tailless', 'Huge', 'Blue-eyed', 1],
    ['Ancient Egypt’s cat goddess?', 'Bastet', 'Isis', 'Hathor', 'Nut', 2],
    ['A young cat is a…', 'Kitten', 'Kit', 'Cub', 'Pup', 1],
    ['Which dog breed is famous for its wrinkles?', 'Shar Pei', 'Whippet', 'Collie', 'Samoyed', 1]
  ] },
  { id: 'tennis', name: 'Tennis', cat: 'Sport', hue: 'mint', ic: 'ball', q: [
    ['Which Grand Slam is played on grass?', 'Wimbledon', 'French Open', 'US Open', 'Australian Open', 1],
    ['Which Grand Slam is played on clay?', 'French Open', 'Wimbledon', 'US Open', 'Australian Open', 1],
    ['Zero in tennis is called…', 'Love', 'Nil', 'Zip', 'Duck', 1],
    ['Most French Open men’s singles titles?', 'Rafael Nadal', 'Roger Federer', 'Novak Djokovic', 'Björn Borg', 1],
    ['40–40 is called…', 'Deuce', 'Advantage', 'Tie', 'Love all', 1],
    ['Most Davis Cup titles?', 'United States', 'Australia', 'France', 'Spain', 2],
    ['Serena Williams’ champion sister?', 'Venus', 'Vanessa', 'Victoria', 'Valerie', 1],
    ['A standard tiebreak is won at…', '7 points, 2 clear', '5 points', '10 points', '6 points', 2],
    ['First man to win 20 Grand Slam singles titles?', 'Roger Federer', 'Rafael Nadal', 'Pete Sampras', 'Novak Djokovic', 2],
    ['The US Open is played in…', 'New York', 'Los Angeles', 'Miami', 'Washington', 1],
    ['At Wimbledon, players must wear almost all…', 'White', 'Green', 'Black', 'Purple', 1],
    ['First Grand Slam of the year?', 'Australian Open', 'French Open', 'Wimbledon', 'US Open', 1]
  ] },
  { id: 'basketball', name: 'Basketball', cat: 'Sport', hue: 'coral', ic: 'ball', q: [
    ['Players per team on court?', '5', '6', '7', '4', 1],
    ['A shot from beyond the arc is worth…', '3 points', '2 points', '4 points', '1 point', 1],
    ['Who invented basketball?', 'James Naismith', 'Abner Doubleday', 'Walter Camp', 'Phil Knight', 2],
    ['Slovenian NBA Rookie of the Year 2019?', 'Luka Dončić', 'Goran Dragić', 'Beno Udrih', 'Zoran Dragić', 1],
    ['NBA team with the most championships?', 'Boston Celtics', 'Chicago Bulls', 'Golden State Warriors', 'Miami Heat', 2],
    ['Michael Jordan won six titles with the…', 'Chicago Bulls', 'Washington Wizards', 'Detroit Pistons', 'Boston Celtics', 1],
    ['Height of the hoop?', '3.05 m', '2.75 m', '3.35 m', '2.95 m', 2],
    ['Who won EuroBasket 2017?', 'Slovenia', 'Serbia', 'Spain', 'Lithuania', 1],
    ['A free throw is worth…', '1 point', '2 points', '3 points', 'Half a point', 1],
    ['Length of an NBA quarter?', '12 minutes', '10 minutes', '15 minutes', '20 minutes', 2],
    ['Walking with the ball without dribbling is…', 'Travelling', 'Charging', 'Goaltending', 'Double dribble', 1],
    ['NBA all-time leading scorer?', 'LeBron James', 'Kareem Abdul-Jabbar', 'Michael Jordan', 'Kobe Bryant', 2]
  ] },
  { id: 'f1', name: 'Formula 1', cat: 'Sport', hue: 'coral', ic: 'flag', q: [
    ['Most F1 world titles (shared record)?', 'Schumacher and Hamilton', 'Senna and Prost', 'Vettel and Verstappen', 'Fangio and Lauda', 2],
    ['Which team races in red?', 'Ferrari', 'McLaren', 'Williams', 'Alpine', 1],
    ['The Monaco Grand Prix is raced on…', 'City streets', 'A desert circuit', 'An oval', 'Gravel', 1],
    ['Flag that ends the race?', 'Chequered flag', 'Red flag', 'Green flag', 'Blue flag', 1],
    ['Ayrton Senna came from…', 'Brazil', 'Argentina', 'Portugal', 'Italy', 1],
    ['How many tyres change in a normal pit stop?', '4', '2', '3', '6', 1],
    ['Which flag tells a driver to let a faster car pass?', 'Blue flag', 'Yellow flag', 'White flag', 'Black flag', 2],
    ['Max Verstappen’s nationality?', 'Dutch', 'Belgian', 'German', 'Austrian', 1],
    ['DRS helps cars to…', 'Overtake on straights', 'Brake later', 'Start faster', 'Save fuel', 2],
    ['Points for a race win?', '25', '10', '20', '30', 2],
    ['The British Grand Prix is held at…', 'Silverstone', 'Monza', 'Spa', 'Imola', 1],
    ['Which Italian track is the “Temple of Speed”?', 'Monza', 'Imola', 'Mugello', 'Misano', 2]
  ] },
  { id: 'winter', name: 'Winter Sports', cat: 'Sport', hue: 'blue', ic: 'mountain', q: [
    ['Slovenian ski flying hill famous for world records?', 'Planica', 'Bled', 'Pokljuka', 'Rogla', 1],
    ['Biathlon combines skiing and…', 'Shooting', 'Skating', 'Archery', 'Snowboarding', 1],
    ['Ice hockey players per team on the ice?', '6', '5', '7', '11', 1],
    ['Curling stones slide on…', 'Ice', 'Snow', 'Wood', 'Grass', 1],
    ['Most Winter Olympic medals ever?', 'Norway', 'USA', 'Germany', 'Canada', 1],
    ['Slovenian skier with Olympic gold and an overall World Cup title?', 'Tina Maze', 'Ilka Štuhec', 'Petra Majdič', 'Mateja Svet', 1],
    ['Bobsleigh, luge and skeleton race on…', 'An ice track', 'A ski slope', 'A ski jump', 'A frozen lake', 1],
    ['Skating jump named after Axel Paulsen?', 'Axel', 'Lutz', 'Salchow', 'Toe loop', 2],
    ['Slalom skiers race through…', 'Gates', 'Hoops', 'Tunnels', 'Jumps', 1],
    ['Snowboarding joined the Olympics in…', '1998', '1988', '2002', '2006', 3],
    ['Slovenian overall ski jumping World Cup winner 2015/16?', 'Peter Prevc', 'Robert Kranjec', 'Jernej Damjan', 'Anže Lanišek', 2],
    ['Nordic combined mixes cross-country skiing and…', 'Ski jumping', 'Biathlon', 'Slalom', 'Speed skating', 2]
  ] },
  { id: 'cycling', name: 'Cycling', cat: 'Sport', hue: 'amber', ic: 'ball', q: [
    ['Leader’s jersey in the Tour de France?', 'Yellow', 'Pink', 'Green', 'Red', 1],
    ['Leader’s jersey in the Giro d’Italia?', 'Pink', 'Yellow', 'Red', 'Blue', 1],
    ['Slovenian who won the 2020 Tour de France?', 'Tadej Pogačar', 'Primož Roglič', 'Matej Mohorič', 'Jan Tratnik', 1],
    ['Primož Roglič’s first Grand Tour win was the…', 'Vuelta a España', 'Tour de France', 'Giro d’Italia', 'Tour of Slovenia', 2],
    ['The polka-dot jersey is for the best…', 'Climber', 'Sprinter', 'Young rider', 'Team', 1],
    ['The Tour de France usually ends in…', 'Paris', 'Nice', 'Lyon', 'Marseille', 1],
    ['The green jersey is for…', 'Points', 'Climbing', 'Youngest rider', 'Best team', 1],
    ['A velodrome is built for…', 'Track cycling', 'BMX', 'Mountain biking', 'Road racing', 1],
    ['The red jersey belongs to the leader of the…', 'Vuelta a España', 'Giro d’Italia', 'Tour de France', 'Tour de Suisse', 2],
    ['Eddy Merckx came from…', 'Belgium', 'France', 'Netherlands', 'Italy', 1],
    ['Which one-day race is the “Hell of the North”?', 'Paris–Roubaix', 'Milan–San Remo', 'Tour of Flanders', 'Il Lombardia', 2],
    ['A Grand Tour lasts about…', '3 weeks', '1 week', '2 weeks', '4 weeks', 1]
  ] },
  { id: 'animated', name: 'Animated Films', cat: 'Film & TV', hue: 'amber', ic: 'film', q: [
    ['Which studio made Toy Story?', 'Pixar', 'DreamWorks', 'Illumination', 'Blue Sky', 1],
    ['Shrek is an…', 'Ogre', 'Troll', 'Giant', 'Goblin', 1],
    ['In Finding Nemo, Nemo is a…', 'Clownfish', 'Goldfish', 'Pufferfish', 'Angelfish', 1],
    ['Studio Ghibli is from…', 'Japan', 'South Korea', 'China', 'France', 1],
    ['Which film has a rat who dreams of cooking?', 'Ratatouille', 'Flushed Away', 'The Rescuers', 'Stuart Little', 1],
    ['Elsa’s sister in Frozen?', 'Anna', 'Ariel', 'Belle', 'Moana', 1],
    ['Which Ghibli film won the Oscar in 2003?', 'Spirited Away', 'Princess Mononoke', 'My Neighbor Totoro', 'Howl’s Moving Castle', 2],
    ['The Lion King is set in…', 'Africa', 'India', 'South America', 'Australia', 1],
    ['In Up, the house is lifted by…', 'Balloons', 'A rocket', 'A storm', 'Birds', 1],
    ['Who voices Woody in Toy Story?', 'Tom Hanks', 'Tim Allen', 'Billy Crystal', 'Robin Williams', 2],
    ['The Minions first appeared in…', 'Despicable Me', 'Shrek', 'Madagascar', 'Ice Age', 1],
    ['Coco is built around Mexico’s…', 'Day of the Dead', 'Independence Day', 'Carnival', 'Christmas', 1]
  ] },
  { id: 'heroes', name: 'Superheroes', cat: 'Film & TV', hue: 'violet', ic: 'film', q: [
    ['Superman’s home planet?', 'Krypton', 'Mars', 'Asgard', 'Oa', 1],
    ['Bruce Wayne is…', 'Batman', 'Iron Man', 'Superman', 'Green Arrow', 1],
    ['Which hero carries a round shield with a star?', 'Captain America', 'Thor', 'Wonder Woman', 'Hawkeye', 1],
    ['Peter Parker got his powers from a…', 'Spider bite', 'Radiation leak', 'Alien ring', 'Magic hammer', 1],
    ['Thor’s hammer is called…', 'Mjölnir', 'Gungnir', 'Excalibur', 'Durandal', 1],
    ['Wonder Woman’s home island?', 'Themyscira', 'Atlantis', 'Krakoa', 'Genosha', 2],
    ['Tony Stark’s hero name?', 'Iron Man', 'Ant-Man', 'War Machine', 'Vision', 1],
    ['Wolverine is one of the…', 'X-Men', 'Avengers', 'Justice League', 'Fantastic Four', 1],
    ['Black Panther rules which nation?', 'Wakanda', 'Latveria', 'Genosha', 'Sokovia', 1],
    ['Which villain wields the Infinity Gauntlet?', 'Thanos', 'Loki', 'Ultron', 'Darkseid', 1],
    ['The Flash’s main power?', 'Super speed', 'Flight', 'Invisibility', 'Super strength', 1],
    ['Who co-created Spider-Man with Steve Ditko?', 'Stan Lee', 'Jack Kirby', 'Bob Kane', 'Frank Miller', 2]
  ] },
  { id: 'sitcoms', name: 'Sitcoms', cat: 'Film & TV', hue: 'pink', ic: 'tv', q: [
    ['Central Perk is the café in…', 'Friends', 'Seinfeld', 'How I Met Your Mother', 'The Office', 1],
    ['Sheldon Cooper first appeared in…', 'The Big Bang Theory', 'Silicon Valley', 'The IT Crowd', 'Community', 1],
    ['Michael Scott’s Dunder Mifflin branch is in…', 'Scranton', 'Stamford', 'Pittsburgh', 'Albany', 2],
    ['How many main friends are in Friends?', '6', '5', '7', '4', 1],
    ['Ted tells his kids a very long story in…', 'How I Met Your Mother', 'Friends', 'New Girl', 'Scrubs', 1],
    ['Seinfeld is set in…', 'New York', 'Los Angeles', 'Chicago', 'Boston', 1],
    ['Ross insists: “We were on a…”', 'Break!', 'Date!', 'Holiday!', 'Roll!', 1],
    ['The bar in Cheers is in…', 'Boston', 'New York', 'Chicago', 'Seattle', 2],
    ['Which sitcom follows the Dunphys and the Pritchetts?', 'Modern Family', 'Arrested Development', 'Malcolm in the Middle', 'The Middle', 1],
    ['Mr. Bean is played by…', 'Rowan Atkinson', 'Hugh Laurie', 'Ricky Gervais', 'John Cleese', 1],
    ['Brooklyn Nine-Nine is set in a…', 'Police precinct', 'Hospital', 'School', 'Restaurant', 1],
    ['Joey Tribbiani’s job?', 'Actor', 'Chef', 'Palaeontologist', 'Masseur', 1]
  ] },
  { id: 'rock', name: 'Rock Legends', cat: 'Music', hue: 'coral', ic: 'mic', q: [
    ['Freddie Mercury sang for…', 'Queen', 'The Rolling Stones', 'Led Zeppelin', 'The Who', 1],
    ['Who recorded “Stairway to Heaven”?', 'Led Zeppelin', 'Pink Floyd', 'Deep Purple', 'Black Sabbath', 1],
    ['Nirvana’s singer?', 'Kurt Cobain', 'Dave Grohl', 'Eddie Vedder', 'Chris Cornell', 1],
    ['The Beatles came from…', 'Liverpool', 'London', 'Manchester', 'Birmingham', 1],
    ['AC/DC formed in…', 'Australia', 'UK', 'USA', 'Canada', 1],
    ['Pink Floyd album with a prism on the cover?', 'The Dark Side of the Moon', 'The Wall', 'Wish You Were Here', 'Animals', 1],
    ['Mick Jagger fronts…', 'The Rolling Stones', 'The Kinks', 'The Doors', 'Aerosmith', 1],
    ['Jimi Hendrix was a legend on…', 'Guitar', 'Drums', 'Bass', 'Piano', 1],
    ['“Smoke on the Water” is by…', 'Deep Purple', 'Black Sabbath', 'Uriah Heep', 'Rainbow', 2],
    ['Bono sings for…', 'U2', 'Coldplay', 'The Police', 'Simple Minds', 1],
    ['Ozzy Osbourne was the voice of…', 'Black Sabbath', 'Iron Maiden', 'Judas Priest', 'Metallica', 1],
    ['Slovenian band known for industrial music and art?', 'Laibach', 'Siddharta', 'Pankrti', 'Avsenik', 1]
  ] },
  { id: 'hiphop', name: 'Hip-Hop', cat: 'Music', hue: 'violet', ic: 'mic', q: [
    ['Eminem’s alter ego?', 'Slim Shady', 'Ziggy Stardust', 'Sasha Fierce', 'Yeezy', 1],
    ['Hip-hop was born in which New York borough?', 'The Bronx', 'Brooklyn', 'Queens', 'Manhattan', 2],
    ['Who released “The Marshall Mathers LP”?', 'Eminem', 'Dr. Dre', '50 Cent', 'Jay-Z', 1],
    ['Tupac is linked with which coast?', 'West Coast', 'East Coast', 'Midwest', 'Gulf Coast', 1],
    ['Which rapper is married to Beyoncé?', 'Jay-Z', 'Kanye West', 'Drake', 'Nas', 1],
    ['Kendrick Lamar’s Pulitzer-winning album?', 'DAMN.', 'good kid, m.A.A.d city', 'To Pimp a Butterfly', 'Mr. Morale', 2],
    ['Drake comes from…', 'Canada', 'USA', 'UK', 'Jamaica', 1],
    ['Moving a record back and forth for sound is…', 'Scratching', 'Sampling', 'Looping', 'Beatboxing', 1],
    ['Who produced Snoop Dogg’s debut album?', 'Dr. Dre', 'Kanye West', 'Pharrell', 'Timbaland', 2],
    ['Who made “Rapper’s Delight” (1979)?', 'The Sugarhill Gang', 'Run-DMC', 'Public Enemy', 'N.W.A', 2],
    ['The Notorious B.I.G. was also known as…', 'Biggie', 'Pac', 'Puff', 'Nas', 1],
    ['Run-DMC remade “Walk This Way” with…', 'Aerosmith', 'Queen', 'Kiss', 'Bon Jovi', 2]
  ] },
  { id: 'eurovision', name: 'Eurovision', cat: 'Music', hue: 'pink', ic: 'mic', q: [
    ['ABBA won Eurovision with…', 'Waterloo', 'Dancing Queen', 'Mamma Mia', 'SOS', 1],
    ['Countries with the most wins (7 each)?', 'Ireland and Sweden', 'Norway and UK', 'France and Italy', 'Netherlands and Israel', 2],
    ['Who won for Switzerland in 1988?', 'Céline Dion', 'Lara Fabian', 'Mireille Mathieu', 'Patricia Kaas', 2],
    ['Lordi, the 2006 monster-rock winners, came from…', 'Finland', 'Norway', 'Sweden', 'Iceland', 1],
    ['Måneskin won in 2021 for…', 'Italy', 'Spain', 'Malta', 'San Marino', 1],
    ['Top score from one jury?', '12 points', '10 points', '15 points', '20 points', 1],
    ['Which non-European country competes every year?', 'Australia', 'Canada', 'USA', 'Japan', 1],
    ['Who won for Sweden in 2023 with “Tattoo”?', 'Loreen', 'Måns Zelmerlöw', 'Carola', 'Cornelia Jakobs', 1],
    ['“Nul points” means a song got…', 'Zero points', 'Top marks', 'Disqualified', 'A tie', 1],
    ['Slovenia’s Eurovision selection show?', 'EMA', 'Melodifestivalen', 'Sanremo', 'Dora', 2],
    ['Who won in 2022?', 'Ukraine', 'Sweden', 'Italy', 'UK', 1],
    ['The first Eurovision took place in…', '1956', '1946', '1966', '1972', 2]
  ] },
  { id: 'instruments', name: 'Instruments', cat: 'Music', hue: 'amber', ic: 'note', q: [
    ['Keys on a standard piano?', '88', '76', '92', '100', 1],
    ['Strings on a standard guitar?', '6', '4', '7', '12', 1],
    ['Largest string instrument in an orchestra?', 'Double bass', 'Cello', 'Viola', 'Harp', 1],
    ['The didgeridoo comes from…', 'Australia', 'Africa', 'India', 'Peru', 1],
    ['Which instrument has 47 strings and seven pedals?', 'Concert harp', 'Piano', 'Cello', 'Zither', 2],
    ['Saxophones are made of brass but count as…', 'Woodwinds', 'Brass', 'Percussion', 'Strings', 2],
    ['An accordion makes sound with…', 'Bellows', 'A bow', 'Hammers', 'Mallets', 1],
    ['Stradivari is famous for making…', 'Violins', 'Pianos', 'Trumpets', 'Guitars', 1],
    ['A xylophone is a…', 'Percussion instrument', 'String instrument', 'Woodwind', 'Brass instrument', 1],
    ['Bagpipes are strongly linked to…', 'Scotland', 'Norway', 'Spain', 'Poland', 1],
    ['Which instrument gives the orchestra its tuning A?', 'Oboe', 'Violin', 'Flute', 'Trumpet', 3],
    ['The Slovenian “frajtonarica” is a…', 'Button accordion', 'Harmonica', 'Zither', 'Bagpipe', 2]
  ] },
  { id: 'egypt', name: 'Ancient Egypt', cat: 'History', hue: 'amber', ic: 'column', q: [
    ['Egyptian kings were called…', 'Pharaohs', 'Emperors', 'Sultans', 'Khans', 1],
    ['Boy king whose tomb was found in 1922?', 'Tutankhamun', 'Ramesses II', 'Khufu', 'Akhenaten', 1],
    ['The Great Pyramid of Giza was built for…', 'Khufu', 'Tutankhamun', 'Cleopatra', 'Ramesses II', 2],
    ['Paper-like material made from reeds?', 'Papyrus', 'Parchment', 'Vellum', 'Rice paper', 1],
    ['Stone that unlocked hieroglyphs?', 'Rosetta Stone', 'Moonstone', 'Black Stone', 'Stone of Scone', 1],
    ['Egypt’s great river?', 'Nile', 'Euphrates', 'Tigris', 'Jordan', 1],
    ['God with the head of a jackal?', 'Anubis', 'Horus', 'Thoth', 'Osiris', 2],
    ['Last active ruler of Ptolemaic Egypt?', 'Cleopatra VII', 'Nefertiti', 'Hatshepsut', 'Nefertari', 2],
    ['Preserved Egyptian bodies are…', 'Mummies', 'Statues', 'Relics', 'Fossils', 1],
    ['Female pharaoh with a famous temple at Deir el-Bahari?', 'Hatshepsut', 'Cleopatra', 'Nefertiti', 'Ankhesenamun', 3],
    ['The Great Sphinx has the body of a…', 'Lion', 'Bull', 'Falcon', 'Jackal', 1],
    ['Writing system of ancient Egypt?', 'Hieroglyphs', 'Cuneiform', 'Runes', 'Glagolitic', 1]
  ] },
  { id: 'rome', name: 'Greece & Rome', cat: 'History', hue: 'coral', ic: 'column', q: [
    ['First Roman emperor?', 'Augustus', 'Julius Caesar', 'Nero', 'Caligula', 2],
    ['Who was killed on the Ides of March?', 'Julius Caesar', 'Augustus', 'Mark Antony', 'Caligula', 1],
    ['The ancient Olympic Games were held at…', 'Olympia', 'Athens', 'Sparta', 'Delphi', 1],
    ['Which volcano buried Pompeii?', 'Vesuvius', 'Etna', 'Stromboli', 'Olympus', 1],
    ['300 Spartans fought the Persians at…', 'Thermopylae', 'Marathon', 'Troy', 'Actium', 2],
    ['Who taught Alexander the Great?', 'Aristotle', 'Plato', 'Socrates', 'Pythagoras', 2],
    ['Roman name for Ljubljana?', 'Emona', 'Celeia', 'Poetovio', 'Aquileia', 2],
    ['Language of ancient Rome?', 'Latin', 'Greek', 'Etruscan', 'Italian', 1],
    ['Hannibal crossed the Alps with…', 'Elephants', 'Camels', 'Chariots', 'Boats', 1],
    ['Rome’s legendary founders, raised by a wolf?', 'Romulus and Remus', 'Castor and Pollux', 'Cain and Abel', 'Jason and Medea', 1],
    ['Ancient Athens is the birthplace of…', 'Democracy', 'Monarchy', 'Empire', 'Feudalism', 1],
    ['The Western Roman Empire fell in…', '476 AD', '1453 AD', '44 BC', '800 AD', 2]
  ] },
  { id: 'ww2', name: 'World War II', cat: 'History', hue: 'blue', ic: 'column', q: [
    ['WWII began in Europe in…', '1939', '1914', '1941', '1936', 1],
    ['The D-Day landings were in…', 'Normandy', 'Brittany', 'Calais', 'Sicily', 1],
    ['British prime minister for most of the war?', 'Winston Churchill', 'Neville Chamberlain', 'Clement Attlee', 'Anthony Eden', 1],
    ['Which attack brought the USA into the war?', 'Pearl Harbor', 'Midway', 'Dunkirk', 'Stalingrad', 1],
    ['Enigma was cracked at…', 'Bletchley Park', 'Los Alamos', 'Oxford', 'The Pentagon', 2],
    ['Battle seen as the turning point in the east?', 'Stalingrad', 'Kursk', 'Berlin', 'Leningrad', 2],
    ['The war in Europe ended in May…', '1945', '1944', '1946', '1943', 1],
    ['Soviet leader during the war?', 'Joseph Stalin', 'Vladimir Lenin', 'Nikita Khrushchev', 'Leon Trotsky', 1],
    ['The 1940 evacuation of Allied troops from France?', 'Dunkirk', 'Normandy', 'Gallipoli', 'Arnhem', 2],
    ['Anne Frank hid in…', 'Amsterdam', 'Berlin', 'Brussels', 'Paris', 1],
    ['Code name of the D-Day invasion?', 'Operation Overlord', 'Operation Barbarossa', 'Operation Market Garden', 'Operation Torch', 2],
    ['Resistance movement in occupied Slovenia?', 'The Partisans', 'The Maquis', 'The Home Army', 'The White Rose', 2]
  ] },
  { id: 'explorers', name: 'Explorers', cat: 'History', hue: 'mint', ic: 'globe', q: [
    ['Columbus reached the Americas in…', '1492', '1498', '1519', '1607', 1],
    ['Who led the first voyage around the world?', 'Ferdinand Magellan', 'Vasco da Gama', 'James Cook', 'Francis Drake', 2],
    ['First to reach the South Pole, in 1911?', 'Roald Amundsen', 'Robert Scott', 'Ernest Shackleton', 'Edmund Hillary', 1],
    ['First confirmed on Everest’s summit, 1953?', 'Hillary and Tenzing', 'Mallory and Irvine', 'Messner and Habeler', 'Amundsen and Scott', 1],
    ['Marco Polo travelled to…', 'China', 'India', 'America', 'Australia', 1],
    ['Vasco da Gama found a sea route from Europe to…', 'India', 'China', 'Brazil', 'Japan', 1],
    ['First person on the Moon?', 'Neil Armstrong', 'Buzz Aldrin', 'Yuri Gagarin', 'Michael Collins', 1],
    ['James Cook charted the east coast of…', 'Australia', 'Antarctica', 'Greenland', 'Brazil', 2],
    ['Lewis and Clark explored the…', 'American West', 'Arctic', 'Amazon', 'Sahara', 2],
    ['Shackleton’s ship crushed by Antarctic ice?', 'Endurance', 'Endeavour', 'Fram', 'Victoria', 2],
    ['First human in space?', 'Yuri Gagarin', 'Neil Armstrong', 'Alan Shepard', 'Valentina Tereshkova', 1],
    ['Ibn Battuta set out from…', 'Morocco', 'Egypt', 'Persia', 'India', 2]
  ] },
  { id: 'coffee', name: 'Coffee & Tea', cat: 'Lifestyle', hue: 'amber', ic: 'cup', q: [
    ['Espresso topped with milk foam is a…', 'Cappuccino', 'Americano', 'Ristretto', 'Lungo', 1],
    ['By legend, coffee was discovered in…', 'Ethiopia', 'Brazil', 'Colombia', 'Italy', 1],
    ['Biggest coffee producer?', 'Brazil', 'Colombia', 'Vietnam', 'Ethiopia', 1],
    ['Matcha is powdered…', 'Green tea', 'Black tea', 'Coffee', 'Cocoa', 1],
    ['Earl Grey is flavoured with…', 'Bergamot', 'Lemon', 'Vanilla', 'Jasmine', 2],
    ['Most tea drunk per person?', 'Turkey', 'UK', 'China', 'India', 2],
    ['An affogato is espresso poured over…', 'Ice cream', 'Milk', 'Whipped cream', 'Chocolate', 1],
    ['Turkish coffee is brewed in a…', 'Cezve', 'Moka pot', 'French press', 'Chemex', 1],
    ['Masala chai comes from…', 'India', 'Japan', 'Morocco', 'Argentina', 1],
    ['The two main coffee species are Arabica and…', 'Robusta', 'Liberica', 'Excelsa', 'Kona', 2],
    ['Yerba mate is a favourite in…', 'Argentina', 'Japan', 'Kenya', 'Turkey', 1],
    ['Decaf coffee has most of its… removed', 'Caffeine', 'Sugar', 'Milk', 'Acidity', 1]
  ] },
  { id: 'cars', name: 'Cars', cat: 'Lifestyle', hue: 'blue', ic: 'flag', q: [
    ['Which company makes the 911?', 'Porsche', 'BMW', 'Ferrari', 'Audi', 1],
    ['The Beetle was made by…', 'Volkswagen', 'Fiat', 'Renault', 'Mini', 1],
    ['Volvo is from…', 'Sweden', 'Norway', 'Germany', 'Finland', 1],
    ['Lamborghini’s badge animal?', 'Bull', 'Horse', 'Lion', 'Jaguar', 1],
    ['Ferrari is from…', 'Italy', 'Spain', 'France', 'Germany', 1],
    ['Who popularised the moving assembly line for cars?', 'Henry Ford', 'Karl Benz', 'Enzo Ferrari', 'Ferdinand Porsche', 1],
    ['The Revoz car plant in Novo mesto belongs to…', 'Renault', 'Volkswagen', 'Fiat', 'Peugeot', 1],
    ['Toyota is from…', 'Japan', 'South Korea', 'China', 'Taiwan', 1],
    ['Tesla mainly makes…', 'Electric cars', 'Diesel trucks', 'Motorbikes', 'Buses', 1],
    ['BMW stands for…', 'Bayerische Motoren Werke', 'Berlin Motor Works', 'British Motor Wagon', 'Bavarian Mobile Works', 2],
    ['Rolls-Royce cars are from…', 'United Kingdom', 'Germany', 'USA', 'Italy', 1],
    ['A tachometer shows…', 'Engine speed', 'Road speed', 'Fuel level', 'Oil pressure', 2]
  ] },
  { id: 'fashion', name: 'Fashion', cat: 'Lifestyle', hue: 'pink', ic: 'brush', q: [
    ['Coco Chanel made famous the…', 'Little black dress', 'Miniskirt', 'Bikini', 'Trench coat', 1],
    ['Fashion capitals: Paris, London, New York and…', 'Milan', 'Berlin', 'Madrid', 'Vienna', 1],
    ['Denim jeans were made popular by…', 'Levi Strauss', 'Calvin Klein', 'Ralph Lauren', 'Tommy Hilfiger', 1],
    ['Mary Quant popularised the…', 'Miniskirt', 'Little black dress', 'Bikini', 'Platform shoe', 2],
    ['The beret is traditionally linked to the…', 'Basque Country', 'Scottish Highlands', 'Alps', 'Russian steppe', 2],
    ['Which fabric comes from silkworms?', 'Silk', 'Wool', 'Linen', 'Cotton', 1],
    ['Haute couture literally means…', 'High sewing', 'Hot fashion', 'Street style', 'Fast fashion', 2],
    ['Whose logo is two interlocking Cs?', 'Chanel', 'Gucci', 'Celine', 'Coach', 1],
    ['Linen is made from…', 'Flax', 'Cotton', 'Hemp', 'Bamboo', 2],
    ['The trench coat was made for soldiers in…', 'World War I', 'The Napoleonic Wars', 'World War II', 'The Crimean War', 2],
    ['Tartan is a pattern linked to…', 'Scotland', 'Ireland', 'Norway', 'Wales', 1],
    ['A stiletto is a kind of…', 'High heel', 'Hat', 'Scarf', 'Belt', 1]
  ] },
  { id: 'desserts', name: 'Desserts', cat: 'Lifestyle', hue: 'coral', ic: 'cup', q: [
    ['Tiramisu comes from…', 'Italy', 'France', 'Austria', 'Spain', 1],
    ['Layered pastry from Prekmurje?', 'Prekmurska gibanica', 'Potica', 'Kremšnita', 'Štruklji', 1],
    ['Lake Bled is famous for its…', 'Cream cake', 'Strudel', 'Doughnuts', 'Pancakes', 1],
    ['Baklava is made with layers of…', 'Filo pastry', 'Puff pastry', 'Shortcrust', 'Sponge', 2],
    ['Crème brûlée has a top of…', 'Burnt sugar', 'Chocolate', 'Meringue', 'Whipped cream', 1],
    ['Sachertorte is a chocolate cake from…', 'Vienna', 'Salzburg', 'Munich', 'Budapest', 1],
    ['Pavlova is named after a…', 'Ballerina', 'Singer', 'Queen', 'Scientist', 2],
    ['French macarons are made with…', 'Almond flour', 'Rice flour', 'Coconut', 'Oats', 2],
    ['Churros come from…', 'Spain', 'Italy', 'Greece', 'Germany', 1],
    ['Potica is usually filled with…', 'Walnuts', 'Apples', 'Cherries', 'Rice', 1],
    ['Mochi is a sweet from…', 'Japan', 'Thailand', 'India', 'Vietnam', 1],
    ['Black Forest cake is made with…', 'Cherries', 'Strawberries', 'Apricots', 'Bananas', 1]
  ] },
  { id: 'myth', name: 'Mythology', cat: 'Culture', hue: 'violet', ic: 'book', q: [
    ['King of the Greek gods?', 'Zeus', 'Poseidon', 'Hades', 'Apollo', 1],
    ['Norse god of thunder?', 'Thor', 'Odin', 'Loki', 'Freyr', 1],
    ['Greek hero of the twelve labours?', 'Heracles', 'Achilles', 'Perseus', 'Theseus', 1],
    ['Medusa turned people to stone when they…', 'Looked at her', 'Touched her', 'Heard her', 'Followed her', 1],
    ['Roman name for Aphrodite?', 'Venus', 'Juno', 'Minerva', 'Diana', 1],
    ['The Norse world tree?', 'Yggdrasil', 'Valhalla', 'Bifröst', 'Asgard', 2],
    ['Who flew too close to the sun?', 'Icarus', 'Daedalus', 'Orpheus', 'Jason', 1],
    ['Egyptian sun god?', 'Ra', 'Osiris', 'Set', 'Anubis', 1],
    ['Achilles’ only weak spot?', 'His heel', 'His shoulder', 'His eye', 'His knee', 1],
    ['Hall of fallen warriors in Norse myth?', 'Valhalla', 'Midgard', 'Hel', 'Olympus', 1],
    ['Slavic god of thunder?', 'Perun', 'Veles', 'Svarog', 'Svetovid', 2],
    ['The horse that got the Greeks into Troy was made of…', 'Wood', 'Bronze', 'Stone', 'Iron', 1]
  ] },
  { id: 'architecture', name: 'Architecture', cat: 'Culture', hue: 'blue', ic: 'column', q: [
    ['The Burj Khalifa is in…', 'Dubai', 'Abu Dhabi', 'Doha', 'Riyadh', 1],
    ['The leaning tower is in…', 'Pisa', 'Rome', 'Florence', 'Venice', 1],
    ['Architect of the Sagrada Família?', 'Antoni Gaudí', 'Le Corbusier', 'Frank Gehry', 'Zaha Hadid', 1],
    ['Pointed arches and flying buttresses mean…', 'Gothic', 'Romanesque', 'Baroque', 'Art Deco', 2],
    ['Frank Gehry’s titanium Guggenheim is in…', 'Bilbao', 'New York', 'Venice', 'Abu Dhabi', 2],
    ['Who designed Fallingwater?', 'Frank Lloyd Wright', 'Mies van der Rohe', 'Louis Kahn', 'I. M. Pei', 2],
    ['Who designed the Louvre’s glass pyramid?', 'I. M. Pei', 'Norman Foster', 'Renzo Piano', 'Jean Nouvel', 2],
    ['The Sydney Opera House roof looks like…', 'Sails', 'Leaves', 'Clouds', 'Wings', 1],
    ['Columns topped with scrolls are…', 'Ionic', 'Doric', 'Corinthian', 'Tuscan', 3],
    ['The Bauhaus school was founded in…', 'Germany', 'France', 'Netherlands', 'Austria', 2],
    ['Which Chinese structure stretches for thousands of kilometres?', 'The Great Wall', 'The Forbidden City', 'The Grand Canal Bridge', 'The Terracotta Army', 1],
    ['Igloos are built from…', 'Blocks of snow', 'Ice cubes', 'Wood', 'Animal hides', 1]
  ] },
  { id: 'boardgames', name: 'Board Games', cat: 'Games', hue: 'mint', ic: 'pad', q: [
    ['In Monopoly you collect money when you pass…', 'GO', 'Jail', 'Free Parking', 'Chance', 1],
    ['Scrabble tiles show a letter and its…', 'Points', 'Colour', 'Moves', 'Picture', 1],
    ['Game where you buy streets and build hotels?', 'Monopoly', 'Risk', 'Catan', 'Cluedo', 1],
    ['In Catan you build…', 'Settlements and roads', 'Castles', 'Railways', 'Space stations', 1],
    ['Risk is a game of…', 'World conquest', 'Trading', 'Racing', 'Detectives', 1],
    ['Dice used in Yahtzee?', '5', '2', '3', '6', 1],
    ['In Cluedo you find the culprit, the weapon and the…', 'Room', 'Motive', 'Time', 'Witness', 1],
    ['Which game has snakes and ladders?', 'Snakes and Ladders', 'Ludo', 'Parcheesi', 'Backgammon', 1],
    ['Checkers per player in backgammon?', '15', '12', '16', '20', 2],
    ['Go is played with black and white…', 'Stones', 'Cards', 'Dice', 'Pawns', 1],
    ['In which country is Ludo called “Človek, ne jezi se”?', 'Slovenia', 'Hungary', 'Italy', 'Austria', 1],
    ['Mahjong comes from…', 'China', 'Japan', 'Korea', 'Vietnam', 1]
  ] },
  { id: 'chess', name: 'Chess', cat: 'Games', hue: 'violet', ic: 'pad', q: [
    ['Squares on a chessboard?', '64', '81', '49', '100', 1],
    ['Only piece that can jump over others?', 'Knight', 'Bishop', 'Rook', 'Queen', 1],
    ['Most powerful piece?', 'Queen', 'King', 'Rook', 'Bishop', 1],
    ['The special king-and-rook move?', 'Castling', 'En passant', 'Promotion', 'Fork', 1],
    ['A pawn that reaches the last rank is…', 'Promoted', 'Removed', 'Frozen', 'Doubled', 1],
    ['World champion from 2013 to 2023?', 'Magnus Carlsen', 'Viswanathan Anand', 'Garry Kasparov', 'Ding Liren', 1],
    ['Pieces each player starts with?', '16', '12', '14', '18', 1],
    ['Which piece only moves diagonally?', 'Bishop', 'Rook', 'Knight', 'King', 1],
    ['Deep Blue beat which world champion in 1997?', 'Garry Kasparov', 'Anatoly Karpov', 'Bobby Fischer', 'Magnus Carlsen', 2],
    ['Checkmate means the king…', 'Is attacked and cannot escape', 'Is captured', 'Has reached the last rank', 'Has moved twice', 1],
    ['Bobby Fischer was from…', 'USA', 'Russia', 'Iceland', 'Hungary', 2],
    ['No legal move but not in check is…', 'Stalemate', 'Checkmate', 'Zugzwang', 'Perpetual check', 2]
  ] },
  { id: 'internet', name: 'Internet & Tech', cat: 'Tech', hue: 'blue', ic: 'bulb', q: [
    ['WWW stands for…', 'World Wide Web', 'World Web Wide', 'Wide World Web', 'Web World Wide', 1],
    ['Who invented the World Wide Web?', 'Tim Berners-Lee', 'Bill Gates', 'Vint Cerf', 'Steve Jobs', 1],
    ['Android is owned by…', 'Google', 'Apple', 'Microsoft', 'Samsung', 1],
    ['CPU stands for…', 'Central Processing Unit', 'Computer Power Unit', 'Central Program Utility', 'Core Processing Upload', 1],
    ['One byte is…', '8 bits', '4 bits', '10 bits', '16 bits', 1],
    ['The first iPhone came out in…', '2007', '2005', '2009', '2010', 2],
    ['Which programming language shares its name with an island?', 'Java', 'Python', 'Ruby', 'Swift', 2],
    ['HTTP is mainly used to…', 'Load web pages', 'Print files', 'Charge batteries', 'Store passwords', 1],
    ['AI stands for…', 'Artificial intelligence', 'Automatic internet', 'Applied information', 'Advanced interface', 1],
    ['In an email address, @ separates the name and the…', 'Domain', 'Password', 'Subject', 'Port', 1],
    ['Google’s founders met at…', 'Stanford', 'Harvard', 'MIT', 'Berkeley', 2],
    ['QR in QR code stands for…', 'Quick Response', 'Quality Record', 'Quick Reader', 'Query Result', 2]
  ] }
];
/* melodies: note names with octave, beat length (1 = quarter). '-' is a rest */
var TUNES = {
  ode: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2',
  elise: 'E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1.5 C4:.5 E4:.5 A4:.5 B4:1.5',
  hall: 'A3:.5 B3:.5 C4:.5 D4:.5 E4:.5 C4:.5 E4:1 D#4:.5 B3:.5 D#4:1 D4:.5 A#3:.5 D4:1',
  nacht: 'G4 -:.5 D4:.5 G4 -:.5 D4:.5 G4:.5 D4:.5 G4:.5 B4:.5 D5:2',
  cancan: 'C4 D4:.5 F4:.5 E4:.5 D4:.5 G4 G4 G4 A4:.5 E4:.5 F4 D4 D4 D4',
  morning: 'G4:.5 E4:.5 D4:.5 C4:.5 D4:.5 E4:.5 G4:.5 E4:.5 D4:.5 C4:.5 D4:.5 E4:.25 D4:.25 E4:.5 G4:.5 E4:.5 G4:.5 A4:.5 E4:.5 A4:.5 G4:.5 E4:.5 D4:.5 C4:2',
  habanera: 'D5:.75 C#5:.25 C5:.5 C5:.5 B4:.75 A#4:.25 A4:.5 A4:.5 G#4:.5 G4:.5 F4:.25 G4:.25 F4:.5 E4:1',
  lullaby: 'E4:.5 E4:.5 G4:1.5 E4:.5 E4:.5 G4:1.5 E4:.5 G4:.5 C5 B4:1 A4 A4 G4',
  wedding: 'C5:.5 F5:.75 F5:.25 F5 F5:.75 G5:.25 E5 E5:.75 F5:.25 D5 E5:.75 F5:.25 G5:2',
  turkish: 'B4:.25 A4:.25 G#4:.25 A4:.25 C5:1 D5:.25 C5:.25 B4:.25 C5:.25 E5:1 F5:.25 E5:.25 D#5:.25 E5:.25 B5:.25 A5:.25 G#5:.25 A5:.25 B5:.25 A5:.25 G#5:.25 A5:.25 C6:1',
  twinkle: 'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2',
  jingle: 'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:3',
  jacques: 'F4 G4 A4 F4 F4 G4 A4 F4 A4 A#4 C5:2 A4 A#4 C5:2',
  bday: 'C4:.75 C4:.25 D4 C4 F4 E4:2 C4:.75 C4:.25 D4 C4 G4 F4:2',
  green: 'A4 C5:2 D5 E5:1.5 F5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:2 A4',
  mary: 'E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2',
  susanna: 'C4:.5 D4:.5 E4 G4 G4:.75 A4:.25 G4 E4 C4:.75 D4:.25 E4 E4 D4 C4 D4:2',
  silent: 'G4:1.5 A4:.5 G4 E4:3 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 B4:3',
  grace: 'D4 G4:2 B4:.5 G4:.5 B4:2 A4 G4:2 E4 D4:2',
  row: 'C4:1.5 C4:1.5 C4 D4:.5 E4:1.5 E4 D4:.5 E4 F4:.5 G4:3'
};

/* ---------- topic illustrations (drawn for DUELBOLT; 100×100) ---------- */
var ILLU = (function () {
  var W = '#F6F7FF', W2 = '#D9DDF2', K = '#0E1433', A = '#FFC447', CO = '#FF7A66', T = '#34D1BF', V = '#AC8FFF', S = 'rgba(14,20,51,.22)', P = '#FF8FC0', B = '#6FA8FF';
  var C = cpath, E = epath, R = rrpath;
  var gnd = function (w) { return [S, E(50, 88, w || 24, 4)]; };
  var spark = function (x, y, s, c) { return [c || A, '']; }, sparkOld = function (x, y, s, c) { return [c || A, 'M' + x + ' ' + (y - s) + 'L' + (x + s * .3) + ' ' + (y - s * .3) + 'L' + (x + s) + ' ' + y + 'L' + (x + s * .3) + ' ' + (y + s * .3) + 'L' + x + ' ' + (y + s) + 'L' + (x - s * .3) + ' ' + (y + s * .3) + 'L' + (x - s) + ' ' + y + 'L' + (x - s * .3) + ' ' + (y - s * .3) + 'Z']; };
  return {
    capitals: [gnd(30), [W2, R(22, 70, 56, 12, 2)], [W, R(26, 46, 48, 26, 1)], [K, R(31, 52, 5, 18, 1) + R(41, 52, 5, 18, 1) + R(54, 52, 5, 18, 1) + R(64, 52, 5, 18, 1)], [W, 'M30 46a20 18 0 0 1 40 0Z'], [W2, R(47, 18, 6, 12, 2)], ['s:' + K, 'M50 6v14', 3], [CO, 'M50 6h14l-3 4 3 4H50Z'], spark(80, 26, 5)],
    geo: [gnd(18), [W2, R(46, 74, 8, 10, 2)], [W2, 'M32 84h36v4H32Z'], [B, C(50, 46, 26)], [T, 'M34 34c6-4 12-2 14 4s-4 8-2 14-6 6-10 2-8-14-2-20zM58 30c6 0 12 4 14 10-4 2-8 0-10 4s-6 2-6-4 0-10 2-10zM58 58c4-2 10 0 10 6s-6 8-10 6-4-10 0-12z'], [K, 'M72 14c-7 0-12 5-12 11 0 8 12 19 12 19s12-11 12-19c0-6-5-11-12-11z'], [CO, C(72, 25, 4)], spark(22, 24, 5)],
    space: [gnd(22), [V, C(50, 50, 22)], [K, E(43, 44, 4, 3) + E(58, 58, 5, 3) + E(54, 38, 3, 2)], ['s:' + A, 'M14 56c4 8 30 4 50-4s30-18 22-22c-3-1-8 0-12 1', 4], [V, 'M28 50a22 22 0 0 1 44 0c-6 4-14 6-22 6s-16-2-22-6z'], [K, E(43, 44, 4, 3) + E(54, 38, 3, 2)], spark(80, 18, 6, W), spark(20, 22, 4, W), spark(84, 72, 4)],
    body: [gnd(22), [CO, 'M50 80S20 62 20 40c0-12 9-20 19-20 6 0 9 3 11 7 2-4 5-7 11-7 10 0 19 8 19 20 0 22-30 40-30 40z'], [W, 'M30 46h10l5-10 7 20 5-12 4 6h10v4H59l-2-3-5 13-7-20-3 6H30z'], spark(80, 20, 5, W)],
    animals: [gnd(24), [CO, 'M24 30L36 54h28L76 30 66 40c-4-4-10-6-16-6s-12 2-16 6z'], [CO, 'M26 50c0 18 10 30 24 30s24-12 24-30c0-10-10-18-24-18S26 40 26 50z'], [W, 'M36 64c4 10 10 14 14 14s10-4 14-14c-4-4-8-6-14-6s-10 2-14 6z'], [K, C(40, 52, 3.4) + C(60, 52, 3.4) + E(50, 64, 4, 3)], [W, 'M30 34l6 12 6-8zM70 34l-6 12-6-8z']],
    football: [gnd(22), [W, C(50, 50, 26)], [K, 'M50 38l10 7-4 12H44l-4-12z'], [K, 'M50 24l-8 4 2 6h12l2-6zM74 46l-2 10-6-2-2-8 6-4zM26 46l2 10 6-2 2-8-6-4zM36 72l10 4 4-6-6-6zM64 72l-10 4-4-6 6-6z'], spark(82, 22, 5)],
    olympics: [gnd(14), [W2, 'M42 50h16l-4 34h-8z'], [W, R(38, 44, 24, 8, 3)], [CO, 'M50 6c4 10 14 16 14 26 0 8-6 12-14 12s-14-4-14-12c0-10 10-16 14-26z'], [A, 'M50 20c3 6 8 10 8 16 0 4-3 6-8 6s-8-2-8-6c0-6 5-10 8-16z'], spark(78, 18, 5, W), spark(22, 30, 4, W)],
    movies: [gnd(28), [K, R(20, 44, 60, 38, 4)], [W, 'M20 34l58-12 3 12-58 12z'], ['s:' + K, 'M32 30l6 10M46 27l6 10M60 24l6 10', 4], [W, R(26, 52, 48, 4, 2) + R(26, 60, 34, 4, 2) + R(26, 68, 40, 4, 2)], spark(82, 16, 5)],
    tv: [gnd(26), [W, R(18, 34, 64, 44, 8)], [V, R(24, 40, 40, 32, 5)], [K, C(72, 48, 3) + C(72, 60, 3)], ['s:' + K, 'M36 34L28 18M64 34l8-16', 3.5], [K, C(28, 17, 2.5) + C(72, 17, 2.5)], ['s:' + W, 'M30 48c4-3 9-3 11 2', 3], [W2, R(26, 78, 8, 6, 2) + R(66, 78, 8, 6, 2)]],
    pop: [gnd(14), [W2, R(46, 60, 8, 24, 3)], [W2, R(36, 82, 28, 4, 2)], [K, R(34, 14, 32, 46, 16)], ['s:' + W, 'M42 24h16M42 32h16M42 40h16', 3], [P, R(34, 46, 32, 6, 2)], spark(78, 20, 6, P), spark(20, 34, 4)],
    retro: [gnd(28), [A, R(16, 30, 68, 46, 6)], [W, R(24, 38, 52, 22, 4)], [K, C(38, 49, 6) + C(62, 49, 6)], [W, C(38, 49, 2.5) + C(62, 49, 2.5)], [K, 'M30 76l6-10h28l6 10z'], [CO, R(24, 38, 52, 5, 2)], spark(84, 22, 5, W)],
    history: [gnd(26), [W2, R(28, 80, 44, 6, 2)], [W, R(34, 30, 22, 50, 1)], ['s:' + W2, 'M40 36v40M45 36v40M50 36v40', 2.5], [W, R(30, 24, 30, 8, 2)], [W, 'M60 70l18-8 4 8-18 8z'], [A, C(80, 66, 4)], spark(78, 24, 5)],
    inventions: [gnd(12), [W, C(50, 40, 22)], ['s:' + A, 'M42 44l4 8 4-8 4 8 4-8', 3], [W2, R(40, 60, 20, 8, 2)], [K, R(42, 68, 16, 10, 3)], ['s:' + A, 'M12 40h8M80 40h8M22 18l5 5M78 18l-5 5', 3.5], spark(80, 54, 4)],
    food: [gnd(22), [A, 'M50 14L20 76c18 8 42 8 60 0z'], [CO, C(44, 50, 5) + C(56, 62, 5) + C(48, 68, 4) + C(54, 36, 4)], [W, 'M20 76c18 8 42 8 60 0l2 6c-20 8-44 8-64 0z'], [T, E(62, 46, 4, 2.5)]],
    art: [gnd(24), [W, 'M50 18c-20 0-34 14-34 30 0 14 12 22 22 18 6-2 6 6 12 8 16 4 32-10 32-26 0-16-14-30-32-30z'], [CO, C(34, 40, 5)], [A, C(46, 30, 5)], [T, C(62, 32, 5)], [V, C(70, 48, 5)], ['s:' + K, 'M82 16L58 58', 5], [A, 'M54 58l6 3-4 8-5-3z']],
    books: [gnd(30), [W, 'M50 30c-10-6-22-8-32-6v48c10-2 22 0 32 6z'], [W2, 'M50 30c10-6 22-8 32-6v48c-10-2-22 0-32 6z'], ['s:' + K, 'M50 30v48', 2.5], ['s:' + V, 'M26 36c6-1 12 0 18 2M26 44c6-1 12 0 18 2M26 52c6-1 12 0 18 2', 2.5], [CO, 'M62 24h8v20l-4-4-4 4z'], spark(84, 16, 5)],
    games: [gnd(26), [W, 'M28 36h44c10 0 16 10 16 22 0 10-4 16-10 16-8 0-10-10-18-10H40c-8 0-10 10-18 10-6 0-10-6-10-16 0-12 6-22 16-22z'], [K, R(26, 48, 14, 4, 1) + R(31, 43, 4, 14, 1)], [CO, C(66, 46, 4)], [T, C(74, 54, 4)], [A, C(58, 54, 4)], [V, C(66, 62, 4)], spark(80, 20, 5)],
    science: [gnd(18), [W, 'M42 14h16v4h-2v18l18 34c3 6-1 12-8 12H34c-7 0-11-6-8-12l18-34V18h-2z'], [T, 'M32 64h36l5 8c2 4-1 8-6 8H33c-5 0-8-4-6-8z'], [W, C(44, 72, 3) + C(56, 68, 2)], [V, C(70, 22, 5)], [V, C(80, 34, 3)], spark(24, 26, 5)],
    words: [gnd(26), [V, 'M14 24h44c4 0 6 2 6 6v22c0 4-2 6-6 6H32l-10 8v-8h-8c-4 0-6-2-6-6V30c0-4 2-6 6-6z'], ['s:' + W, 'M20 50l7-18 7 18M23 43h8M40 37c3-3 9-2 9 3v10M49 44c-5-2-11 0-10 4s9 3 10-2', 3.5], [W, 'M60 46h22c4 0 6 2 6 6v14c0 4-2 6-6 6h-4v8l-8-8H60c-4 0-6-2-6-6V52c0-4 2-6 6-6z'], [K, C(64, 59, 2.5) + C(71, 59, 2.5) + C(78, 59, 2.5)]],
    europe: [gnd(20), [B, C(50, 48, 26)], [A, (function () { var s = ''; for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; s += C(50 + 18 * Math.cos(a), 48 + 18 * Math.sin(a), 2.6); } return s; })()], [K, 'M50 22c-6 0-10 4-10 9 0 7 10 16 10 16s10-9 10-16c0-5-4-9-10-9z'], [CO, C(50, 31, 3.5)]],
    classical: [gnd(28), [K, 'M18 70c0-24 18-42 44-42h8c6 0 12 6 12 12v30z'], [W, R(18, 70, 64, 10, 2)], ['s:' + K, 'M26 70v10M34 70v10M42 70v10M50 70v10M58 70v10M66 70v10M74 70v10', 2.5], [W2, R(20, 80, 6, 6, 1) + R(74, 80, 6, 6, 1)], [A, 'M68 12v18a5 4 0 1 1-3-4V12z'], spark(28, 22, 5, W)],
    folk: [gnd(24), [W, 'M20 56c0-18 14-32 30-32s30 14 30 32h-6c0-14-10-26-24-26S26 42 26 56z'], [CO, R(16, 52, 14, 26, 6) + R(70, 52, 14, 26, 6)], [K, R(20, 56, 6, 18, 3) + R(74, 56, 6, 18, 3)], [A, 'M46 44v18a5 4 0 1 1-3-4V44zM46 44l12-3v6l-12 3z'], spark(80, 22, 5, P)],
    flags: [gnd(18), [W2, R(26, 12, 5, 76, 2)], [CO, R(31, 16, 46, 11, 2)], [W, R(31, 27, 46, 11, 0)], [B, R(31, 38, 46, 11, 2)], [A, C(28.5, 11, 4)], spark(80, 66, 5)],
    rivers: [[B, 'M8 58c10-6 20 6 30 0s20-6 30 0 20 6 30 0v26c-10 6-20-6-30 0s-20 6-30 0-20-6-30 0z'], ['s:' + W, 'M18 72c6-3 10 3 16 0M56 78c6-3 10 3 16 0', 3], [W, 'M36 54h28l-5 7H41z'], ['s:' + K, 'M50 22v32', 3], [W, 'M52 24l14 26H52z'], [CO, 'M50 22l-9 4 9 4z'], spark(80, 22, 5)],
    islands: [[B, E(50, 82, 42, 9)], [A, 'M22 82c4-12 16-18 28-18s24 6 28 18z'], ['s:' + K, 'M52 66c-2-14 0-28 6-40', 4], [T, 'M58 26c-10-6-22-4-28 4 10-2 18 0 28-4zM58 26c8-8 20-10 28-4-10 0-18 2-28 4zM58 26c4 10 2 20-6 26 2-10 4-18 6-26zM58 26c-12 4-18 12-18 22 6-8 12-16 18-22z'], [CO, C(60, 31, 3) + C(55, 33, 3)], spark(20, 24, 5)],
    mountains: [gnd(36), [V, 'M10 86l30-54 30 54z'], [W2, 'M44 86l24-42 24 42z'], [W, 'M40 32l-8 14 5-2 3 4 4-4 5 2z'], [W, 'M68 44l-6 10 4-1 2 3 3-3 4 1z'], spark(22, 22, 5)],
    usstates: [gnd(26), [W2, R(18, 26, 64, 52, 8)], [CO, R(18, 38, 64, 6, 0) + R(18, 52, 64, 6, 0) + R(18, 66, 64, 6, 0)], [K, 'M26 26h22v26H18V34a8 8 0 0 1 8-8z'], spark(33, 39, 6, W)],
    landmarks: [gnd(28), [K, 'M50 10l4 22h-8zM44 32h12l6 30H38zM36 62h28l10 26H58c0-8-4-12-8-12s-8 4-8 12H26z'], [W, R(39, 58, 22, 4, 1)], [A, C(50, 10, 2.5)], spark(78, 24, 5), spark(22, 40, 4, W)],
    chemistry: [gnd(30), [W, R(24, 22, 12, 58, 6) + R(44, 16, 12, 64, 6) + R(64, 26, 12, 54, 6)], [T, 'M24 52h12v22a6 6 0 0 1-12 0z'], [CO, 'M44 44h12v30a6 6 0 0 1-12 0z'], [V, 'M64 58h12v16a6 6 0 0 1-12 0z'], [W2, R(16, 34, 68, 5, 2)], spark(84, 16, 5)],
    physics: [gnd(20), ['s:' + V, E(50, 50, 36, 12), 3.5], ['s:' + T, E(50, 50, 12, 36), 3.5], [CO, C(50, 50, 8)], [A, C(86, 50, 4) + C(50, 14, 4)], spark(80, 18, 5, W)],
    dinosaurs: [gnd(30), [W, 'M20 70c0-14 12-24 28-24h10c4-14 10-24 20-24 6 0 10 4 10 8s-4 6-8 6c-4 0-6 4-6 10v14c0 10-8 18-18 18H34c-8 0-14-4-16-8l-12 4c2-4 8-8 14-6z'], [W, R(34, 74, 8, 14, 3) + R(54, 74, 8, 14, 3)], [CO, 'M40 46l4-8 4 8zM50 44l4-8 4 8z'], [K, C(80, 28, 2)], spark(20, 26, 5)],
    weather: [[A, C(36, 38, 16)], [W, 'M30 68c-8 0-14-6-14-13s6-13 14-13c2-8 9-14 18-14 10 0 18 8 18 18h2c7 0 12 5 12 11s-5 11-12 11z'], ['s:' + B, 'M34 78l-3 8M50 78l-3 8M66 78l-3 8', 4]],
    math: [gnd(24), [K, R(28, 14, 44, 70, 8)], [T, R(34, 20, 32, 14, 3)], [W2, R(34, 40, 8, 8, 2) + R(46, 40, 8, 8, 2) + R(58, 40, 8, 8, 2) + R(34, 52, 8, 8, 2) + R(46, 52, 8, 8, 2) + R(34, 64, 8, 8, 2) + R(46, 64, 8, 8, 2)], [CO, R(58, 52, 8, 20, 2)], spark(84, 20, 5)],
    oceans: [[W, 'M22 52c8-14 30-16 44 0-14 16-36 14-44 0z'], [CO, 'M64 52l18-12v24z'], [W2, C(34, 48, 4.5)], [K, C(35, 48, 2.2)], ['s:' + CO, 'M48 42c3 6 3 14 0 20', 3], [W, C(20, 30, 3) + C(27, 22, 2) + C(16, 18, 2)], [B, 'M8 80c10-5 20 5 30 0s20-5 30 0 20 5 30 0v8H8z']],
    birds: [gnd(18), [W, C(48, 54, 22)], [W, C(64, 34, 12)], [CO, 'M74 34l12 3-12 4z'], [K, C(67, 32, 2.4)], [A, 'M28 56c6-10 18-12 26-6-6 10-18 12-26 6z'], ['s:' + K, 'M44 76v12M54 76v12', 3]],
    plants: [gnd(20), [CO, 'M34 62h32l-4 26H38z'], [W2, R(30, 58, 40, 8, 2)], [T, 'M50 58c-2-18-12-30-26-30 2 16 12 26 26 30zM50 58c2-22 12-36 28-38-2 18-12 32-28 38z'], ['s:' + K, 'M50 58V38', 3]],
    pets: [gnd(24), [W, E(50, 62, 18, 15)], [W, E(30, 40, 7, 9) + E(44, 30, 7, 9) + E(58, 30, 7, 9) + E(72, 40, 7, 9)], [K, E(50, 64, 6, 4)], spark(84, 22, 5)],
    tennis: [gnd(18), [A, C(40, 54, 22)], ['s:' + W, C(40, 54, 23), 2.5], ['s:' + W, 'M20 46c10 4 14 14 10 26M60 36c-10 2-16 12-12 26', 3], ['s:' + K, E(74, 28, 11, 15), 4], ['s:' + K, 'M68 42l-8 18', 5]],
    basketball: [gnd(22), [CO, C(50, 50, 28)], ['s:' + W, C(50, 50, 29), 3], ['s:' + K, 'M22 50h56M50 22v56M30 30c10 10 10 30 0 40M70 30c-10 10-10 30 0 40', 3]],
    f1: [gnd(34), [W, 'M14 66c0-6 4-10 10-10h14l8-10h16l6 10h14c6 0 10 4 10 10v6H14z'], [K, C(28, 74, 9) + C(72, 74, 9)], [W2, C(28, 74, 4) + C(72, 74, 4)], [K, 'M48 48h12l4 8H44z'], [CO, R(14, 62, 72, 4, 0)], [K, R(80, 50, 6, 10, 1)]],
    winter: [['s:' + W, 'M50 14v72M19 32l62 36M19 68l62-36M43 20l7 7 7-7M43 80l7-7 7 7', 4], [B, C(50, 50, 7)], spark(84, 20, 5)],
    cycling: [gnd(30), ['s:' + K, C(28, 64, 15) + C(72, 64, 15), 4], ['s:' + W, 'M28 64l16-24h22l6 24M44 40l14 24h14M38 34h12M66 40l-2-8h8', 5], [K, C(28, 64, 3) + C(72, 64, 3)]],
    animated: [gnd(26), [W2, R(20, 28, 44, 54, 6)], [W, R(30, 20, 46, 56, 6)], ['s:' + W2, 'M36 60c8-18 16-22 24-6', 3], [CO, C(64, 46, 8)], spark(84, 18, 5)],
    heroes: [gnd(28), [W2, 'M30 30h40l12 54c-10 4-22-2-32 2-10-4-22 2-32-2z'], [K, 'M18 40c8-10 22-12 32-4 10-8 24-6 32 4-4 12-14 16-24 12-4-2-6-4-8-4s-4 2-8 4c-10 4-20 0-24-12z'], [W, E(36, 42, 6, 4) + E(64, 42, 6, 4)], spark(50, 16, 8)],
    sitcoms: [gnd(36), [W2, R(20, 36, 60, 22, 8)], [W2, R(14, 52, 72, 24, 8)], [W, R(8, 48, 14, 30, 6) + R(78, 48, 14, 30, 6)], [K, R(20, 76, 6, 8, 2) + R(74, 76, 6, 8, 2)], [CO, R(26, 56, 22, 8, 4) + R(52, 56, 22, 8, 4)]],
    rock: [[W, 'M30 58c-10 0-16 8-14 16s12 12 20 8c4 6 14 8 20 2s4-14-2-18c4-6 2-14-6-16-6-2-12 2-14 8z'], [K, 'M50 46l28-28 6 6-28 28z'], [K, C(38, 66, 5)], [CO, R(78, 10, 10, 10, 2)], ['s:' + K, 'M30 76l12-12', 3]],
    hiphop: [gnd(32), [W2, R(14, 38, 72, 44, 8)], [K, C(32, 62, 12) + C(68, 62, 12)], [W, C(32, 62, 5) + C(68, 62, 5)], [K, R(42, 44, 16, 8, 2)], ['s:' + K, 'M28 38c0-10 8-16 22-16s22 6 22 16', 4]],
    eurovision: [[W, 'M50 84S18 64 18 42c0-10 8-18 17-18 6 0 11 3 15 8 4-5 9-8 15-8 9 0 17 8 17 18 0 22-32 42-32 42z'], [K, R(44, 26, 12, 26, 6)], ['s:' + K, 'M50 52v12M42 64h16', 3], [W, R(44, 26, 12, 7, 3)], spark(82, 18, 5, W)],
    instruments: [gnd(26), [W2, R(22, 46, 56, 34, 4)], [CO, R(22, 46, 56, 6, 2) + R(22, 74, 56, 6, 2)], [W, E(50, 46, 28, 8)], ['s:' + K, 'M26 54l10 22M42 56l8 20M58 56l-8 20M74 54l-10 22', 2.5], ['s:' + K, 'M30 18l16 24M70 18L54 42', 4], [A, C(29, 17, 4) + C(71, 17, 4)]],
    egypt: [[A, C(78, 20, 8)], gnd(40), [W, 'M14 86L50 24l36 62z'], [W2, 'M50 24l36 62H56z'], ['s:' + K, 'M30 66h28M38 52h18', 2.5]],
    rome: [gnd(22), [W2, 'M26 68c0-22 10-34 24-34s24 12 24 34v8H60V62H40v14H26z'], [CO, 'M30 36c4-16 14-24 20-24s16 8 20 24c-6-6-12-8-20-8s-14 2-20 8z'], [K, R(40, 56, 20, 6, 2)], spark(84, 24, 5)],
    ww2: [[B, 'M38 10h10l6 28H44zM52 10h10l-6 28h-8z'], [CO, 'M44 10h12l-4 24h-4z'], [W, C(50, 62, 20)], [A, 'M50 48l3.8 7.7 8.5 1.2-6.1 6 1.4 8.5-7.6-4-7.6 4 1.4-8.5-6.1-6 8.5-1.2z']],
    explorers: [gnd(22), [W, C(50, 50, 30)], ['s:' + K, C(50, 50, 30), 4], [CO, 'M50 24l7 26H43z'], [K, 'M43 50h14l-7 26z'], [A, C(50, 50, 4)]],
    coffee: [gnd(30), [W2, E(48, 80, 34, 6)], [W, 'M24 48h48v14c0 12-10 20-24 20s-24-8-24-20z'], ['s:' + W, 'M72 52c10 0 12 12 2 14', 5], [K, E(48, 48, 24, 5)], ['s:' + W2, 'M40 38c-4-6 4-10 0-16M54 38c-4-6 4-10 0-16', 3]],
    cars: [gnd(34), [W, 'M12 70v-10c0-6 4-10 10-10l10-14c2-3 5-4 8-4h22c4 0 7 2 9 5l9 13h6c6 0 10 4 10 10v10z'], [B, 'M36 36h12v14H28zM54 36h10l8 14H54z'], [K, C(30, 72, 9) + C(72, 72, 9)], [W2, C(30, 72, 4) + C(72, 72, 4)], [A, R(80, 58, 6, 4, 2)]],
    fashion: [gnd(24), ['s:' + K, 'M50 22c0-6 8-6 8 0s-8 4-8 10L22 46h56L50 32', 3], [W, 'M38 46h24l4 14 12 26H22l12-26z'], [CO, R(38, 46, 24, 6, 2)]],
    desserts: [gnd(20), [CO, 'M30 58h40l-6 28H36z'], ['s:' + W, 'M40 60l2 24M50 60v24M60 60l-2 24', 2], [W, 'M26 58c0-10 8-16 14-16 2-8 8-12 14-10 8-2 16 6 14 12 6 2 6 10 6 14z'], [CO, C(54, 26, 5)], ['s:' + K, 'M54 21c2-4 6-6 10-6', 2]],
    myth: [[B, 'M10 82c10-5 20 5 30 0s20-5 30 0 20 5 30 0v8H10z'], ['s:' + K, 'M50 84V32M36 18v14c0 8 6 12 14 12s14-4 14-12V18M50 12v32', 5], [W, 'M33 18l3-8 3 8zM47 12l3-8 3 8zM61 18l3-8 3 8z'], spark(80, 22, 5, W)],
    architecture: [gnd(36), [B, R(18, 40, 20, 48, 2)], [V, R(42, 14, 18, 74, 2)], [W2, R(64, 30, 20, 58, 2)], [W, R(46, 22, 4, 6, 1) + R(52, 22, 4, 6, 1) + R(46, 34, 4, 6, 1) + R(52, 34, 4, 6, 1) + R(46, 46, 4, 6, 1) + R(52, 46, 4, 6, 1) + R(22, 48, 4, 6, 1) + R(30, 48, 4, 6, 1) + R(22, 60, 4, 6, 1) + R(30, 60, 4, 6, 1)], [K, R(68, 38, 4, 6, 1) + R(76, 38, 4, 6, 1) + R(68, 50, 4, 6, 1) + R(76, 50, 4, 6, 1)]],
    boardgames: [gnd(30), [W, R(16, 42, 34, 34, 7)], [CO, R(50, 28, 34, 34, 7)], [K, C(26, 52, 3.5) + C(40, 66, 3.5) + C(33, 59, 3.5)], [W, C(60, 38, 3.5) + C(74, 38, 3.5) + C(60, 52, 3.5) + C(74, 52, 3.5)]],
    chess: [gnd(22), [K, C(50, 28, 10)], [K, 'M42 42h16l-2 4c4 8 8 20 8 30H36c0-10 4-22 8-30z'], [K, R(32, 76, 36, 10, 4)], [W, C(46, 25, 3)], spark(80, 24, 5)],
    internet: [gnd(36), [W2, 'M10 76h80l-6 8H16z'], [K, R(20, 24, 60, 50, 5)], [B, R(25, 29, 50, 40, 3)], ['s:' + W, 'M40 50c6-6 14-6 20 0M44 56c4-3 8-3 12 0', 3], [W, C(50, 62, 2.5)]]
  };
})();

var TW = (function () {
  var COLORS = ['coral', 'teal', 'amber', 'violet'];

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeDeck() {
    var d = [], id = 0, i, v;
    COLORS.forEach(function (c) {
      d.push({ id: id++, color: c, kind: 'num', value: 0 });
      for (v = 1; v <= 9; v++) {
        d.push({ id: id++, color: c, kind: 'num', value: v });
        d.push({ id: id++, color: c, kind: 'num', value: v });
      }
      ['skip', 'rev', 'd2'].forEach(function (k) {
        d.push({ id: id++, color: c, kind: k });
        d.push({ id: id++, color: c, kind: k });
      });
    });
    for (i = 0; i < 4; i++) d.push({ id: id++, color: null, kind: 'wild' });
    for (i = 0; i < 4; i++) d.push({ id: id++, color: null, kind: 'w4' });
    return d;
  }

  function shuffle(a, r) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function newGame(n, opts) {
    opts = opts || {};
    if (n < 2 || n > 4) throw new Error('2–4 igralci');
    var r = opts.rand || Math.random;
    var deck = shuffle(makeDeck(), r);
    var players = [], i, k;
    for (i = 0; i < n; i++) players.push({ hand: [] });
    var hs = Math.max(3, Math.min(10, opts.hand || 7));
    for (k = 0; k < hs; k++) for (i = 0; i < n; i++) players[i].hand.push(deck.pop());
    var idx = -1;
    for (var j = deck.length - 1; j >= 0; j--) { if (deck[j].kind === 'num') { idx = j; break; } }
    var start = deck.splice(idx, 1)[0];
    var armed = []; for (i = 0; i < n; i++) armed.push(-1);
    return {
      n: n, mode: opts.mode === 'extreme' ? 'extreme' : 'classic', players: players, deck: deck, discard: [start], color: start.color,
      dir: 1, turn: (opts.first || 0) % n, winner: -1, pending: null, chain: null, dues: [], armed: armed,
      rand: r, reshuffles: 0, stall: 0, stalemate: false, moves: 0, pen: { caught: opts.catchPen || 2, falseTwist: opts.falsePen || 2 }
    };
  }

  function top(s) { return s.discard[s.discard.length - 1]; }
  function step(s, from, k) { return (((from + s.dir * k) % s.n) + s.n) % s.n; }
  function findIn(h, id) { for (var i = 0; i < h.length; i++) if (h[i].id === id) return h[i]; return null; }
  function identical(a, b) { return !!a && !!b && a.kind === b.kind && a.color === b.color && (a.kind !== 'num' || a.value === b.value); }
  function isWild(c) { return c.kind === 'wild' || c.kind === 'w4'; }

  function canPlay(s, p, card) {
    if (s.chain) return card.kind === s.chain.kind;
    var t = top(s);
    if (card.kind === 'wild') return true;
    if (card.kind === 'w4') return !s.players[p].hand.some(function (c) { return c.color === s.color; });
    if (card.color === s.color) return true;
    if (card.kind === 'num') return t.kind === 'num' && t.value === card.value;
    return t.kind === card.kind;
  }

  function legalIds(s, p) {
    if (s.winner >= 0 || s.turn !== p) return [];
    var h = s.players[p].hand;
    if (s.pending) {
      if (s.pending.p !== p) return [];
      var c = findIn(h, s.pending.cardId);
      return c && canPlay(s, p, c) ? [c.id] : [];
    }
    return h.filter(function (c) { return canPlay(s, p, c); }).map(function (c) { return c.id; });
  }

  // EXTREME: cards a player may throw in out of turn (identical to the top card)
  function jumpIds(s, p) {
    if (s.mode !== 'extreme' || s.winner >= 0 || s.turn === p) return [];
    var t = top(s);
    return s.players[p].hand.filter(function (c) { return identical(c, t); }).map(function (c) { return c.id; });
  }

  // identical cards in hand that go together with `id` (EXTREME multi-play)
  function groupOf(s, p, id) {
    var h = s.players[p].hand, c = findIn(h, id);
    if (!c) return [];
    if (s.mode !== 'extreme') return [id];
    var g = [id];
    h.forEach(function (x) { if (x.id !== id && identical(x, c)) g.push(x.id); });
    return g;
  }

  function refill(s) {
    if (s.deck.length) return 0;
    if (s.discard.length <= 1) return -1;
    var t = s.discard.pop();
    var rest = s.discard;
    s.discard = [t];
    s.deck = shuffle(rest, s.rand);
    s.reshuffles++;
    return 1;
  }

  function drawN(s, p, k) {
    var got = [], refilled = false;
    for (var i = 0; i < k; i++) {
      var r = refill(s);
      if (r < 0) break;
      if (r > 0) refilled = true;
      var c = s.deck.pop();
      s.players[p].hand.push(c);
      got.push(c);
    }
    if (got.length) clearDue(s, p);
    if (got.length) s.armed[p] = -1;
    return { cards: got, refilled: refilled };
  }

  function checkStall(s) {
    if (s.deck.length === 0 && s.discard.length <= 1) s.stall++; else s.stall = 0;
    if (s.stall >= s.n * 2 && s.winner < 0) {
      var best = 0;
      for (var i = 1; i < s.n; i++) if (s.players[i].hand.length < s.players[best].hand.length) best = i;
      s.winner = best; s.stalemate = true; s.chain = null;
    }
  }

  // several players can be vulnerable at once (forgot TWIST!); each until their own next turn
  function clearDue(s, p) { s.dues = s.dues.filter(function (d) { return d.p !== p; }); }
  function dueOf(s, p) { for (var i = 0; i < s.dues.length; i++) if (s.dues[i].p === p) return s.dues[i]; return null; }
  function settle(s) { clearDue(s, s.turn); }

  function falseTwist(s, p) {
    if (s.mode !== 'extreme' || s.armed[p] !== s.moves) return null;
    s.armed[p] = -1;
    var fp = drawN(s, p, (s.pen && s.pen.falseTwist) || 2);
    return { p: p, cards: fp.cards };
  }
  function accept(s, p) {
    if (!s.chain || s.turn !== p) throw new Error('Ni verige');
    var total = s.chain.total, kind = s.chain.kind, ft = falseTwist(s, p);
    var d = drawN(s, p, total);
    s.chain = null;
    s.moves++;
    s.turn = step(s, p, 1);
    if (!d.cards.length) checkStall(s); else s.stall = 0;
    settle(s);
    return { type: 'accept', p: p, cards: d.cards, total: total, kind: kind, refilled: d.refilled, falseTwist: ft };
  }

  function draw(s, p) {
    if (s.winner >= 0) throw new Error('Partija je končana');
    if (s.turn !== p) throw new Error('Ni tvoja poteza');
    if (s.chain) return accept(s, p);
    if (s.pending) throw new Error('Karto si že vlekel');
    var ft = falseTwist(s, p);
    var d = drawN(s, p, 1);
    var ev = { type: 'draw', p: p, cards: d.cards, refilled: d.refilled, playable: false, passed: false, falseTwist: ft };
    s.moves++;
    if (!d.cards.length) { s.turn = step(s, p, 1); ev.passed = true; checkStall(s); settle(s); return ev; }
    s.stall = 0;
    if (canPlay(s, p, d.cards[0])) { s.pending = { p: p, cardId: d.cards[0].id }; ev.playable = true; }
    else { s.turn = step(s, p, 1); ev.passed = true; }
    settle(s);
    return ev;
  }

  function pass(s, p) {
    if (!s.pending || s.pending.p !== p || s.turn !== p) throw new Error('Ni mogoče predati');
    s.pending = null;
    s.moves++;
    s.turn = step(s, p, 1);
    settle(s);
    return { type: 'pass', p: p };
  }

  function play(s, p, ids, color) {
    if (!Array.isArray(ids)) ids = [ids];
    if (s.winner >= 0) throw new Error('Partija je končana');
    if (!ids.length) throw new Error('Ni karte');
    if (ids.length > 1 && s.mode !== 'extreme') throw new Error('Več kart naenkrat le v načinu EXTREME');
    var h = s.players[p].hand;
    var cards = ids.map(function (id) { return findIn(h, id); });
    if (cards.some(function (c) { return !c; })) throw new Error('Karte ni v roki');
    if (new Set(ids).size !== ids.length) throw new Error('Podvojena karta');
    for (var i = 1; i < cards.length; i++) if (!identical(cards[i], cards[0])) throw new Error('Karte niso enake');
    var jump = s.turn !== p;
    if (jump) {
      if (s.mode !== 'extreme') throw new Error('Ni tvoja poteza');
      if (!identical(cards[0], top(s))) throw new Error('Prehitevaš lahko le s popolnoma enako karto');
    } else if (legalIds(s, p).indexOf(ids[0]) < 0) throw new Error('Neveljavna poteza');
    var card = cards[0], wild = isWild(card), k = cards.length;
    if (wild && COLORS.indexOf(color) < 0 && h.length > k) throw new Error('Izberi barvo');
    cards.forEach(function (c) { h.splice(h.indexOf(c), 1); s.discard.push(c); });
    var skippedByJump = [];
    if (jump) { var q = step(s, s.turn, 0); while (q !== p) { skippedByJump.push(q); q = step(s, q, 1); } }
    s.pending = null; s.stall = 0; s.moves++;
    clearDue(s, p);
    var prevColor = s.color;
    s.color = wild ? (COLORS.indexOf(color) >= 0 ? color : prevColor) : card.color;
    var ev = { type: 'play', p: p, card: card, cards: cards, count: k, jump: jump, jumpedOver: skippedByJump, color: s.color, colorChanged: s.color !== prevColor };
    if (h.length === 0) { s.winner = p; s.chain = null; ev.win = true; return ev; }
    if (h.length === 1) {
      var called = s.armed[p] === s.moves - 1;
      if (!called) s.dues.push({ p: p, at: s.moves });
      ev.twistCalled = called; ev.twistDue = !called;
    } else if (s.mode === 'extreme' && s.armed[p] === s.moves - 1) {
      var fp = drawN(s, p, (s.pen && s.pen.falseTwist) || 2); ev.falseTwist = { p: p, cards: fp.cards };
    }
    s.armed[p] = -1;
    var nx = step(s, p, 1), j;
    if (s.mode === 'extreme') {
      switch (card.kind) {
        case 'skip':
          ev.skippedList = []; for (j = 1; j <= k; j++) ev.skippedList.push(step(s, p, j)); ev.skipped = nx; s.turn = step(s, p, k + 1);
          break;
        case 'rev':
          if (s.n === 2) { if (k % 2) { ev.reverseAsSkip = true; ev.skipped = nx; } else ev.reverseCancel = true; s.turn = step(s, p, k + 1); }
          else { if (k % 2) s.dir *= -1; ev.reversed = k % 2 === 1; ev.revCount = k; s.turn = step(s, p, 1); }
          break;
        case 'd2':
        case 'w4':
          var add = (card.kind === 'd2' ? 2 : 4) * k;
          s.chain = { kind: card.kind, total: (s.chain ? s.chain.total : 0) + add };
          ev.chainTotal = s.chain.total; ev.chainKind = card.kind; ev.chainAdd = add;
          s.turn = nx;
          break;
        default:
          s.turn = nx;
      }
      settle(s);
      return ev;
    }
    switch (card.kind) {
      case 'skip': ev.skipped = nx; s.turn = step(s, p, 2); break;
      case 'rev':
        if (s.n === 2) { ev.skipped = nx; ev.reverseAsSkip = true; s.turn = step(s, p, 2); }
        else { s.dir *= -1; ev.reversed = true; s.turn = step(s, p, 1); }
        break;
      case 'd2':
      case 'w4':
        var dd = drawN(s, nx, card.kind === 'd2' ? 2 : 4);
        ev.penalty = { p: nx, cards: dd.cards, refilled: dd.refilled };
        ev.skipped = nx;
        s.turn = step(s, p, 2);
        break;
      default:
        s.turn = nx;
    }
    settle(s);
    return ev;
  }

  // manual TWIST!: press it in the move that takes you to one card — on your turn holding two cards,
  // or (EXTREME) holding three with a playable identical pair, or before a jump-in that leaves you with one.
  // No late calls: forget it and you can be caught until your next turn.
  function canTwist(s, p) {
    if (s.winner >= 0 || isArmed(s, p)) return false;
    var h = s.players[p].hand.length;
    if (s.turn === p) {
      if (h === 2) return s.mode !== 'extreme' || legalIds(s, p).length > 0;
      if (h === 3 && s.mode === 'extreme' && !s.pending) return legalIds(s, p).some(function (id) { return groupOf(s, p, id).length === 2; });
      return false;
    }
    var j = jumpIds(s, p);
    return j.length > 0 && j.length === h - 1;
  }
  function isArmed(s, p) { return s.armed[p] === s.moves; }
  function callTwist(s, p) {
    if (!canTwist(s, p)) return { ok: false };
    s.armed[p] = s.moves;
    return { ok: true, armed: true };
  }
  function catchTwist(s, target) {
    if (!dueOf(s, target) || s.winner >= 0) return null;
    clearDue(s, target);
    var d = drawN(s, target, (s.pen && s.pen.caught) || 2);
    return { type: 'caught', p: target, cards: d.cards, refilled: d.refilled };
  }

  function points(card) {
    if (card.kind === 'num') return card.value;
    if (isWild(card)) return 50;
    return 20;
  }

  function score(s) {
    var rows = s.players.map(function (pl, i) {
      return { p: i, cards: pl.hand.length, pts: pl.hand.reduce(function (a, c) { return a + points(c); }, 0) };
    });
    var total = rows.reduce(function (a, r) { return r.p === s.winner ? a : a + r.pts; }, 0);
    return { winner: s.winner, total: total, rows: rows };
  }

  function bestColor(hand, r) {
    var cnt = { coral: 0, teal: 0, amber: 0, violet: 0 };
    hand.forEach(function (c) { if (c.color) cnt[c.color] += 1 + (c.kind !== 'num' ? 0.5 : 0); });
    var max = -1, opts = [];
    COLORS.forEach(function (c) {
      if (cnt[c] > max) { max = cnt[c]; opts = [c]; } else if (cnt[c] === max) opts.push(c);
    });
    return opts[Math.floor((r || Math.random)() * opts.length)];
  }

  // level: 'easy' plays a random legal card about half the time, 'hard' plays sharper with less noise
  function aiMove(s, p, level) {
    var ids = legalIds(s, p);
    if (!ids.length) return { action: s.pending ? 'pass' : 'draw' };
    var h = s.players[p].hand, r = s.rand || Math.random;
    if (level === 'easy' && r() < 0.45) {
      var pick = findIn(h, ids[Math.floor(r() * ids.length)]);
      var g0 = s.pending ? [pick.id] : groupOf(s, p, pick.id);
      return { action: 'play', cardId: pick.id, ids: g0, color: isWild(pick) ? COLORS[Math.floor(r() * 4)] : null };
    }
    var noise = level === 'hard' ? 0.8 : 2.5;
    var nx = step(s, p, 1);
    var danger = s.players[nx].hand.length <= 2;
    var best = null, bestScore = -1e9;
    ids.forEach(function (id) {
      var c = findIn(h, id), sc = 0;
      var rest = h.filter(function (x) { return x !== c; });
      var sameColorLeft = c.color ? rest.filter(function (x) { return x.color === c.color; }).length : 0;
      if (s.chain) sc = c.kind === s.chain.kind ? 30 : 20;
      else switch (c.kind) {
        case 'num': sc = 10 + c.value * 0.4; break;
        case 'skip': case 'rev': sc = danger ? 30 : 11; break;
        case 'd2': sc = danger ? 36 : (s.mode === 'extreme' ? 13 : 12); break;
        case 'wild': sc = danger ? 6 : 2; break;
        case 'w4': sc = danger ? 40 : 1; break;
      }
      sc += sameColorLeft * 1.5;
      if (s.mode === 'extreme') sc += (groupOf(s, p, id).length - 1) * 4;
      if (rest.length <= 2 && isWild(c)) sc += 4;
      sc += r() * noise;
      if (sc > bestScore) { bestScore = sc; best = c; }
    });
    var group = s.pending ? [best.id] : groupOf(s, p, best.id);
    var color = null;
    if (isWild(best)) color = bestColor(h.filter(function (x) { return group.indexOf(x.id) < 0; }), r);
    return { action: 'play', cardId: best.id, ids: group, color: color };
  }

  function aiJump(s, p) {
    var ids = jumpIds(s, p);
    if (!ids.length) return null;
    var h = s.players[p].hand;
    var c = findIn(h, ids[0]);
    var color = isWild(c) ? bestColor(h.filter(function (x) { return ids.indexOf(x.id) < 0; }), s.rand) : null;
    return { ids: ids, color: color };
  }

  function total(s) {
    return s.deck.length + s.discard.length + s.players.reduce(function (a, pl) { return a + pl.hand.length; }, 0);
  }

  function sortHand(h) {
    var order = { coral: 0, teal: 1, amber: 2, violet: 3 };
    var kindOrder = { num: 0, skip: 1, rev: 2, d2: 3, wild: 4, w4: 5 };
    return h.slice().sort(function (a, b) {
      var ca = a.color ? order[a.color] : 4, cb = b.color ? order[b.color] : 4;
      if (ca !== cb) return ca - cb;
      var ka = kindOrder[a.kind], kb = kindOrder[b.kind];
      if (ka !== kb) return ka - kb;
      if (a.kind === 'num') return a.value - b.value;
      return a.id - b.id;
    });
  }

  return {
    COLORS: COLORS, rng: rng, makeDeck: makeDeck, shuffle: shuffle, newGame: newGame,
    top: top, step: step, canPlay: canPlay, legalIds: legalIds, jumpIds: jumpIds, groupOf: groupOf, identical: identical, isWild: isWild,
    draw: draw, accept: accept, pass: pass, play: play, callTwist: callTwist, canTwist: canTwist, isArmed: isArmed, dueOf: dueOf, catchTwist: catchTwist,
    points: points, score: score, bestColor: bestColor, aiMove: aiMove, aiJump: aiJump,
    total: total, sortHand: sortHand, findIn: findIn
  };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = TW;

var SHAPES = {"circle": "M50 8a42 42 0 1 1 0 84a42 42 0 1 1 0-84z", "tri": "M50 7 L95 88 L5 88 Z", "square": "M24 11h52a13 13 0 0 1 13 13v52a13 13 0 0 1-13 13H24a13 13 0 0 1-13-13V24a13 13 0 0 1 13-13z", "star": "M50.0 7.0 L61.5 37.2 L93.7 38.8 L68.5 59.0 L77.0 90.2 L50.0 72.5 L23.0 90.2 L31.5 59.0 L6.3 38.8 L38.5 37.2Z"};
var IC = {
  soundOn: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11',
  soundOff: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4zM16 9.5l5 5M21 9.5l-5 5',
  skip: 'M4 6l6 6-6 6M11 6l6 6-6 6M20.5 5v14',
  rev: 'M5 10a7 7 0 0 1 12.2-3.6L19 8.2M19 3.5v4.7h-4.7M19 14a7 7 0 0 1-12.2 3.6L5 15.8M5 20.5v-4.7h4.7',
  copy: 'M9 9h10v11H9zM5 15V4h10',
  check: 'M5 12.5l4.5 4.5L19 7',
  play: 'M8 5.5v13l10.5-6.5z',
  quests: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2',
  ranks: 'M5 20V11M12 20V5M19 20v-6',
  shop: 'M5 8h14l-1.2 12H6.2zM9 8V6.5a3 3 0 0 1 6 0V8',
  profile: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5a7.5 7.5 0 0 1 15 0'
};
var COLOR_NAME = { coral: 'Coral', teal: 'Teal', amber: 'Amber', violet: 'Violet' };
var SHAPE_OF = { coral: 'circle', teal: 'tri', amber: 'square', violet: 'star' };
var SHAPE_NAME = { coral: 'circle', teal: 'triangle', amber: 'square', violet: 'star' };
var KIND_NAME = { skip: 'Skip', rev: 'Reverse', d2: 'Plus two', wild: 'Wild', w4: 'Wild plus four' };
var AVS = ['av-coral', 'av-teal', 'av-violet', 'av-amber', 'av-rose', 'av-sky', 'av-lime', 'av-sand'];
var AV_NAMES = ['Coral', 'Teal', 'Violet', 'Amber', 'Rose', 'Sky', 'Lime', 'Sand'];
var BOT_NAMES = [{ name: 'Ada', f: true }, { name: 'Max', f: false }, { name: 'Ivy', f: true }];
var SEATS = { 2: ['top'], 3: ['left', 'right'], 4: ['left', 'top', 'right'] };
var LEVEL_WORD = { easy: 'Easy', normal: 'Normal', hard: 'Hard' };
var FLAGS = {
  SI: 'radial-gradient(circle at 31% 46%, #0F47AF 0 13%, #FFFFFF 14% 17%, rgba(0,0,0,0) 18%), linear-gradient(#FFFFFF 0 33.4%, #0F47AF 33.4% 66.7%, #E8112D 66.7%)',
  HR: 'radial-gradient(circle at 50% 50%, #FF0000 0 12%, #FFFFFF 13% 17%, rgba(0,0,0,0) 18%), linear-gradient(#FF0000 0 33.4%, #FFFFFF 33.4% 66.7%, #171796 66.7%)',
  RS: 'linear-gradient(#C6363C 0 33.4%, #0C4076 33.4% 66.7%, #FFFFFF 66.7%)',
  DE: 'linear-gradient(#1A1A1A 0 33.4%, #DD0000 33.4% 66.7%, #FFCE00 66.7%)',
  FR: 'linear-gradient(90deg, #0055A4 0 33.4%, #FFFFFF 33.4% 66.7%, #EF4135 66.7%)',
  IT: 'linear-gradient(90deg, #009246 0 33.4%, #FFFFFF 33.4% 66.7%, #CE2B37 66.7%)',
  IE: 'linear-gradient(90deg, #169B62 0 33.4%, #FFFFFF 33.4% 66.7%, #FF883E 66.7%)',
  NL: 'linear-gradient(#AE1C28 0 33.4%, #FFFFFF 33.4% 66.7%, #21468B 66.7%)',
  AT: 'linear-gradient(#ED2939 0 33.4%, #FFFFFF 33.4% 66.7%, #ED2939 66.7%)',
  PL: 'linear-gradient(#FFFFFF 0 50%, #DC143C 50%)',
  HU: 'linear-gradient(#CD2A3E 0 33.4%, #FFFFFF 33.4% 66.7%, #436F4D 66.7%)',
  BE: 'linear-gradient(90deg, #1A1A1A 0 33.4%, #FAE042 33.4% 66.7%, #ED2939 66.7%)',
  UA: 'linear-gradient(#0057B7 0 50%, #FFD700 50%)',
  ID: 'linear-gradient(#CE1126 0 50%, #FFFFFF 50%)',
  JP: 'radial-gradient(circle closest-side, #BC002D 0 58%, #FFFFFF 62%)',
  LT: 'linear-gradient(#FDB913 0 33.4%, #006A44 33.4% 66.7%, #C1272D 66.7%)',
  PE: 'linear-gradient(90deg, #D91023 0 33.4%, #FFFFFF 33.4% 66.7%, #D91023 66.7%)',
  RO: 'linear-gradient(90deg, #002B7F 0 33.4%, #FCD116 33.4% 66.7%, #CE1126 66.7%)',
  NG: 'linear-gradient(90deg, #008751 0 33.4%, #FFFFFF 33.4% 66.7%, #008751 66.7%)',
  CO: 'linear-gradient(#FCD116 0 50%, #003893 50% 75%, #CE1126 75%)',
  EE: 'linear-gradient(#0072CE 0 33.4%, #1A1A1A 33.4% 66.7%, #FFFFFF 66.7%)',
  BG: 'linear-gradient(#FFFFFF 0 33.4%, #00966E 33.4% 66.7%, #D62612 66.7%)',
  ES: 'linear-gradient(#AA151B 0 25%, #F1BF00 25% 75%, #AA151B 75%)',
  SE: 'linear-gradient(90deg, rgba(0,0,0,0) 30%, #FECC00 30% 44%, rgba(0,0,0,0) 44%), linear-gradient(rgba(0,0,0,0) 40%, #FECC00 40% 60%, rgba(0,0,0,0) 60%), #006AA7',
  XX: 'linear-gradient(135deg, #3A4170, #6B74A8)'
};
var COUNTRIES = [
  { cc: 'SI', name: 'Slovenia' }, { cc: 'HR', name: 'Croatia' }, { cc: 'RS', name: 'Serbia' }, { cc: 'AT', name: 'Austria' },
  { cc: 'DE', name: 'Germany' }, { cc: 'IT', name: 'Italy' }, { cc: 'FR', name: 'France' }, { cc: 'ES', name: 'Spain' },
  { cc: 'NL', name: 'Netherlands' }, { cc: 'PL', name: 'Poland' }, { cc: 'SE', name: 'Sweden' }, { cc: 'XX', name: 'Other' }
];
var CC_NAME = {}; COUNTRIES.forEach(function (c) { CC_NAME[c.cc] = c.name; });
var WORLD = [
  { name: 'Aiko', f: true, cc: 'JP', country: 'Japan', x: 86, y: 36 }, { name: 'Haruto', f: false, cc: 'JP', country: 'Japan', x: 84, y: 40 },
  { name: 'Jonas', f: false, cc: 'DE', country: 'Germany', x: 51, y: 27 }, { name: 'Lena', f: true, cc: 'DE', country: 'Germany', x: 52, y: 29 },
  { name: 'Hugo', f: false, cc: 'FR', country: 'France', x: 47, y: 31 }, { name: 'Chloé', f: true, cc: 'FR', country: 'France', x: 46, y: 32 },
  { name: 'Matteo', f: false, cc: 'IT', country: 'Italy', x: 52, y: 35 }, { name: 'Giulia', f: true, cc: 'IT', country: 'Italy', x: 53, y: 36 },
  { name: 'Aoife', f: true, cc: 'IE', country: 'Ireland', x: 42, y: 26 }, { name: 'Daan', f: false, cc: 'NL', country: 'Netherlands', x: 49, y: 26 },
  { name: 'Lukas', f: false, cc: 'AT', country: 'Austria', x: 53, y: 31 }, { name: 'Zosia', f: true, cc: 'PL', country: 'Poland', x: 56, y: 26 },
  { name: 'Réka', f: true, cc: 'HU', country: 'Hungary', x: 56, y: 32 }, { name: 'Arthur', f: false, cc: 'BE', country: 'Belgium', x: 48, y: 28 },
  { name: 'Oksana', f: true, cc: 'UA', country: 'Ukraine', x: 60, y: 28 }, { name: 'Bayu', f: false, cc: 'ID', country: 'Indonesia', x: 80, y: 62 },
  { name: 'Putri', f: true, cc: 'ID', country: 'Indonesia', x: 78, y: 64 }, { name: 'Rūta', f: true, cc: 'LT', country: 'Lithuania', x: 57, y: 23 },
  { name: 'Mateo', f: false, cc: 'PE', country: 'Peru', x: 24, y: 64 }, { name: 'Ioana', f: true, cc: 'RO', country: 'Romania', x: 59, y: 33 },
  { name: 'Chidi', f: false, cc: 'NG', country: 'Nigeria', x: 50, y: 55 }, { name: 'Amara', f: true, cc: 'NG', country: 'Nigeria', x: 51, y: 57 },
  { name: 'Valentina', f: true, cc: 'CO', country: 'Colombia', x: 25, y: 55 }, { name: 'Santiago', f: false, cc: 'CO', country: 'Colombia', x: 26, y: 57 },
  { name: 'Kristjan', f: false, cc: 'EE', country: 'Estonia', x: 58, y: 20 }, { name: 'Elena', f: true, cc: 'BG', country: 'Bulgaria', x: 59, y: 35 },
  { name: 'Luka', f: false, cc: 'SI', country: 'Slovenia', x: 54, y: 32 }, { name: 'Zala', f: true, cc: 'SI', country: 'Slovenia', x: 54, y: 33 },
  { name: 'Ivan', f: false, cc: 'HR', country: 'Croatia', x: 55, y: 34 }, { name: 'Marta', f: true, cc: 'ES', country: 'Spain', x: 45, y: 37 },
  { name: 'Erik', f: false, cc: 'SE', country: 'Sweden', x: 54, y: 18 }, { name: 'Milica', f: true, cc: 'RS', country: 'Serbia', x: 57, y: 35 }
];
var SCAN = ['Brazil', 'Canada', 'Australia', 'India', 'South Korea', 'Mexico', 'Spain', 'Sweden', 'Turkey', 'Egypt', 'Chile', 'Vietnam', 'Norway', 'Kenya', 'Argentina', 'Portugal', 'Greece', 'Thailand', 'Morocco', 'Finland', 'Japan', 'Germany', 'Nigeria', 'Slovenia'];
var NICK_A = ['Swift', 'Lucky', 'Wild', 'Clever', 'Sneaky', 'Bold', 'Cosmic', 'Rapid', 'Silent', 'Mighty', 'Sunny', 'Turbo'];
var NICK_B = ['Fox', 'Owl', 'Tiger', 'Comet', 'Falcon', 'Panda', 'Wolf', 'Otter', 'Raven', 'Lynx', 'Shark', 'Moose'];
var SLO_NAMES = ['luka_kranj', 'nikaa.lj', 'zan_x9', 'eva.mb', 'timbo_17', 'lanaa_k', 'jan_ce', 'zala.bled', 'maks_nm', 'ana_kp', 'galgal', 'ema.slo', 'nejc_vrh', 'pia_77', 'rok_ptuj', 'sara.lu', 'jaka_kr', 'tara.mb', 'miha_dol', 'lea_novo', 'urban_x', 'kaja.lj', 'domen_99', 'spela_m'];
var FRIEND_NAMES = ['tina_k', 'marko.p', 'petrica', 'blaz_rok', 'ursa.n', 'klemen_88'];
var USERNAMES = { 'Aiko': 'aiko_rmx', 'Haruto': 'haru.dev', 'Jonas': 'jonas_kln', 'Lena': 'lena.lmn', 'Hugo': 'hugo404', 'Chloé': 'chloe_mtp', 'Matteo': 'matte0_rm', 'Giulia': 'giuliaa.v', 'Aoife': 'aoife_dub', 'Daan': 'daanplays', 'Lukas': 'lukas_wien', 'Zosia': 'zosia.k', 'Réka': 'reka_bp', 'Arthur': 'arthur_gnt', 'Oksana': 'oks_lviv', 'Bayu': 'bayu.jkt', 'Putri': 'putri_ayu', 'Rūta': 'ruta_vln', 'Mateo': 'mateo_lima', 'Ioana': 'ioana.cj', 'Chidi': 'chidi_lagos', 'Amara': 'amara.o', 'Valentina': 'vale_bog', 'Santiago': 'santi_med', 'Kristjan': 'kris_tln', 'Elena': 'elena_sf', 'Luka': 'lukaa_lj', 'Zala': 'zala.mb', 'Ivan': 'ivan_st', 'Marta': 'marta.bcn', 'Erik': 'erik_got', 'Milica': 'mici_ns' };
WORLD.forEach(function (w) { w.user = USERNAMES[w.name] || w.name.toLowerCase(); });

var BACKS = [
  { id: 'midnight', name: 'Midnight', price: 0 }, { id: 'sunset', name: 'Sunset', price: 300, lvl: 3 }, { id: 'mint', name: 'Mint Wave', price: 300 },
  { id: 'neon', name: 'Neon Grid', price: 450, lvl: 7 }, { id: 'gold', name: 'Gold Rush', price: 600, lvl: 12 }, { id: 'ember', name: 'Ember', special: 'Day-7 streak reward' },
  { id: 'friend', name: 'Friendship', special: 'Invite reward' }, { id: 's1', name: 'Season 1', special: 'Season pass, tier 5', anim: true },
  { id: 'flow', name: 'Aurora Flow', price: 900, anim: true }, { id: 'blaze', name: 'Blaze', price: 1100, anim: true }, { id: 'shine', name: 'Gold Shine', price: 1200, anim: true }, { id: 'holo', name: 'Hologram', special: 'Premium pass preview', locked: true }
];
var TABLES = [
  { id: 'midnight', name: 'Midnight', price: 0 }, { id: 'forest', name: 'Forest', price: 400, lvl: 5 }, { id: 'ocean', name: 'Deep Ocean', price: 500, lvl: 10 },
  { id: 'crimson', name: 'Crimson', price: 400, lvl: 15 }, { id: 'inferno', name: 'Inferno', special: 'Day-30 streak reward', anim: true }, { id: 'aurora', name: 'Aurora', special: 'Season pass, tier 10', anim: true },
  { id: 'snowfall', name: 'Snowfall', price: 1000, anim: true }, { id: 'galaxy', name: 'Galaxy', price: 1400, anim: true },
  { id: 'winter', name: 'Winter', special: 'Free in December' }, { id: 'summer', name: 'Summer', special: 'Free in June' }, { id: 'royal', name: 'Royal', special: 'Premium pass preview', locked: true }
];
var EMOTES = [
  { id: 'caught', t: 'Caught!' }, { id: 'haha', t: 'Haha' }, { id: 'oops', t: 'Oops' }, { id: 'gg', t: 'GG' }, { id: 'revenge', t: 'Revenge!' }, { id: 'rematch', t: 'Rematch?' },
  { id: 'nice', t: 'Nice one', price: 150, lvl: 4 }, { id: 'wow', t: 'Wow', price: 150, lvl: 8 }, { id: 'unlucky', t: 'Unlucky', price: 150 }, { id: 'gotcha', t: 'Gotcha', price: 150 },
  { id: 'close', t: 'So close', special: 'Season pass, tier 2' }, { id: 'boss', t: 'Boss move', special: 'Premium pass preview', locked: true }
];
var BASE_EMOTES = ['caught', 'haha', 'oops', 'gg', 'revenge', 'rematch'];
var FXS = [{ id: 'confetti', name: 'Confetti', price: 0 }, { id: 'fireworks', name: 'Fireworks', price: 800, anim: true }, { id: 'goldrain', name: 'Gold Rain', price: 1000, anim: true }, { id: 'stars', name: 'Star Burst', special: 'Season pass, tier 8', anim: true }];
var CATALOG = { back: BACKS, table: TABLES, emote: EMOTES, fx: FXS };
var KIND_WORD = { back: 'style', table: 'theme', emote: 'reaction', fx: 'win effect' };
var TABLE_PARTS = { winter: 'p-snow', snowfall: 'p-snow', inferno: 'p-ember', galaxy: 'p-star' };
var LEVEL_REWARDS = { 3: { kind: 'emote', id: 'unlucky' }, 4: { kind: 'emote', id: 'nice' }, 5: { kind: 'table', id: 'forest' }, 7: { kind: 'emote', id: 'gotcha' }, 8: { kind: 'emote', id: 'wow' }, 10: { kind: 'table', id: 'ocean' }, 12: { kind: 'table', id: 'galaxy' }, 15: { kind: 'table', id: 'crimson' } };
var PASS_FREE = [{ coins: 100 }, { kind: 'emote', id: 'close' }, { coins: 150 }, { coins: 150 }, { coins: 200 }, { coins: 200 }, { coins: 200 }, { kind: 'fx', id: 'stars' }, { coins: 250 }, { kind: 'table', id: 'aurora' }];
var PASS_PREM = [{ kind: 'fx', id: 'goldrain' }, { coins: 300 }, { kind: 'emote', id: 'boss' }, { coins: 300 }, { kind: 'table', id: 'royal' }, { coins: 400 }, { coins: 400 }, { coins: 500 }, { coins: 500 }, { coins: 800 }];
var PASS_STEP = 150;
var STREAK_MILES = [{ day: 3, r: { coins: 150 } }, { day: 7, r: { kind: 'fx', id: 'fireworks' } }, { day: 30, r: { kind: 'table', id: 'inferno' } }];
var LEAGUES = [{ n: 'Bronze', min: 0, cls: 'lg-bronze', lvl: 'easy' }, { n: 'Silver', min: 100, cls: 'lg-silver', lvl: 'normal' }, { n: 'Gold', min: 250, cls: 'lg-gold', lvl: 'normal' }, { n: 'Diamond', min: 450, cls: 'lg-diamond', lvl: 'hard' }, { n: 'Genius', min: 700, cls: 'lg-twist', lvl: 'hard' }];
var QUEST_POOL = [
  { id: 'play3', t: 'Play 3 games', goal: 3, m: 'games', r: 60 }, { id: 'win1', t: 'Win a game', goal: 1, m: 'wins', r: 80 },
  { id: 'right15', t: 'Answer 15 questions right', goal: 15, m: 'correct', r: 70 }, { id: 'fast5', t: 'Answer 5 right in under 2 seconds', goal: 5, m: 'fast', r: 90 },
  { id: 'floor1', t: 'Play a Floor duel', goal: 1, m: 'floor', r: 80 }, { id: 'tune1', t: 'Play a Name That Tune game', goal: 1, m: 'tune', r: 80 },
  { id: 'topics2', t: 'Play 2 different topics', goal: 2, m: 'topics', r: 60 }, { id: 'perfect', t: 'Get every question right in a game', goal: 1, m: 'perfect', r: 150 },
  { id: 'b_play2', t: 'Play 2 games', goal: 2, m: 'games', r: 50, beg: true }, { id: 'b_right5', t: 'Answer 5 questions right', goal: 5, m: 'correct', r: 50, beg: true },
  { id: 'b_fast3', t: 'Answer 3 right in under 5 seconds', goal: 3, m: 'fast5', r: 60, beg: true }, { id: 'b_topics2', t: 'Try 2 different topics', goal: 2, m: 'topics', r: 50, beg: true }
];
var BEGINNER_LEVEL = 5;
var SEASON_EPOCH = Date.UTC(2026, 9, 5) / 864e5;
var GLOBE_DOTS = (function () {
  var r = TW.rng(7), out = [], cls = ['gdot', 'gdot a', 'gdot c'];
  while (out.length < 22) {
    var x = 8 + r() * 84, y = 10 + r() * 80, dx = x - 50, dy = y - 50;
    if (dx * dx + dy * dy > 40 * 40) continue;
    out.push({ x: Math.round(x), y: Math.round(y), dl: Math.round(r() * 2600), cls: cls[out.length % 3] });
  }
  return out;
})();
var CONF_SH = ['circle', 'tri', 'square', 'star'], CONF_CL = ['co', 'te', 'am', 'vi'];
var CONFETTI = (function () {
  var r = TW.rng(99), out = [];
  for (var i = 0; i < 28; i++) out.push({ x: Math.round(r() * 100), d: Math.round(r() * 900), t: 1800 + Math.round(r() * 1500), cls: CONF_CL[i % 4], p: SHAPES[CONF_SH[i % 4]] });
  return out;
})();
var SNOW = (function () {
  var r = TW.rng(5), out = [];
  for (var i = 0; i < 26; i++) out.push({ x: Math.round(r() * 100), y: Math.round(r() * 100), d: -Math.round(r() * 9000), t: 7000 + Math.round(r() * 6000), s: 3 + Math.round(r() * 4) });
  return out;
})();
var TILE_CC = ['c-coral', 'c-teal', 'c-amber', 'c-violet'];

function pad(n) { return (n < 10 ? '0' : '') + n; }
function dayNum(t) { var d = new Date(t); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
function weekNum(t) { var dn = dayNum(t), dow = new Date(t).getDay(); return dn - ((dow + 6) % 7); }
function fmtLeft(ms) { var m = Math.max(0, Math.floor(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60; return d ? d + 'd ' + h + 'h' : h ? h + 'h ' + mm + 'm' : mm + 'm'; }
function fmtNum(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function fmtAgo(ms) { var m = Math.max(1, Math.round(ms / 60000)); return m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + 'h ago' : Math.round(m / 1440) + 'd ago'; }
function plCards(n) { return n + (n === 1 ? ' card' : ' cards'); }
function rotOf(id) { return ((id * 37) % 15) - 7; }
function shuffled(a, r) { var b = a.slice(), rr = r || Math.random; for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(rr() * (i + 1)); var t = b[i]; b[i] = b[j]; b[j] = t; } return b; }
function levelInfo(xp) { var lvl = 1, need = 100, left = xp; while (left >= need) { left -= need; lvl++; need = 100 + 25 * (lvl - 1); } return { level: lvl, into: left, need: need, pct: Math.round(100 * left / need) }; }
function leagueOf(lp) { var l = LEAGUES[0]; LEAGUES.forEach(function (x) { if (lp >= x.min) l = x; }); return l; }
function itemOf(kind, id) { var list = CATALOG[kind] || []; for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
function rewardLabel(r) {
  if (!r) return '';
  if (r.coins) return '+' + r.coins + ' coins';
  var it = itemOf(r.kind, r.id);
  return (it ? (r.kind === 'emote' ? '“' + it.t + '”' : it.name) : r.id) + ' ' + KIND_WORD[r.kind];
}
function cardView(c) {
  if (!c) return null;
  var wildish = c.kind === 'wild' || c.kind === 'w4';
  var big = c.kind === 'num' ? String(c.value) : c.kind === 'd2' ? '+2' : c.kind === 'w4' ? '+4' : '';
  var icon = c.kind === 'skip' ? IC.skip : c.kind === 'rev' ? IC.rev : '';
  var col = c.color ? COLOR_NAME[c.color].toLowerCase() : '';
  var aria = c.kind === 'num' ? col + ' ' + c.value : wildish ? KIND_NAME[c.kind] : col + ' ' + KIND_NAME[c.kind].toLowerCase();
  return {
    id: c.id, cls: 'card c-' + (c.color || 'wild') + ' k-' + c.kind + ((c.kind === 'num' && (c.value === 6 || c.value === 9)) ? ' ul' : ''),
    big: big, hasBig: !!big, isIcon: !!icon, iconD: icon, isWildish: wildish, isWild: c.kind === 'wild',
    shapeD: c.color ? SHAPES[SHAPE_OF[c.color]] : '', aria: aria
  };
}
function fakeCard(color, kind, value) { return cardView({ id: 0, color: color, kind: kind, value: value }); }
var BOT_SHIFT = 0;
/* names that insult, impersonate staff or advertise: checked on the leetspeak-normalised name */
/* names that insult, impersonate staff or advertise. Strong stems are caught anywhere (after undoing leetspeak), short ones only as a whole word, so Sussex, Dickens or Cocktail stay allowed */
var NAME_STRONG = ['fuck', 'shit', 'cunt', 'bitch', 'nigg', 'whore', 'slut', 'porn', 'pussy', 'penis', 'vagina', 'retard', 'hitler', 'nazi', 'jizz', 'dickhead', 'killyourself', 'rapist',
  'kurac', 'kurc', 'pizd', 'picka', 'jebem', 'jebi', 'jebac', 'peder', 'cigan', 'cefur', 'sranj', 'kurb', 'fukat', 'drkat',
  'admin', 'moderator', 'duelbolt', 'official', 'support', 'staff'];
var NAME_SHORT = ['fuk', 'fag', 'sex', 'anal', 'cum', 'dick', 'cock', 'rape', 'kys', 'tit', 'tits', 'ass', 'jeba', 'kurec', 'joske'];
function nameLeet(t) { return String(t || '').toLowerCase().replace(/[čć]/g, 'c').replace(/š/g, 's').replace(/ž/g, 'z').replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't').replace(/8/g, 'b').replace(/[@]/g, 'a').replace(/[$]/g, 's'); }
function nameBlocked(nm) {
  var flat = nameLeet(nm).replace(/[^a-z]/g, ''), squeezed = flat.replace(/(.)\1+/g, '$1');
  if (NAME_STRONG.some(function (w) { return flat.indexOf(w) >= 0 || squeezed.indexOf(w.replace(/(.)\1+/g, '$1')) >= 0; })) return true;
  var words = String(nm || '').replace(/([a-z])([A-Z])/g, '$1 $2').split(/[^A-Za-z0-9@$]+|(?<=[A-Za-z])(?=[0-9]{2,})/).map(function (w) { return nameLeet(w).replace(/[^a-z]/g, ''); }).filter(Boolean);
  return words.some(function (w) { return NAME_SHORT.indexOf(w) >= 0 || NAME_SHORT.indexOf(w.replace(/(.)\1+/g, '$1')) >= 0; });
}
function botProfile(i, slot, lvl) { var act = PERSONAS.filter(function (x) { return !x.off; }); if (!act.length) act = PERSONAS; var per = act[(i + BOT_SHIFT) % act.length], look = PERSONA_LOOK[per.id]; return { name: per.name, f: true, initial: per.name.charAt(0), av: AVS[look.bg], look: look, persona: per, kind: 'bot', flag: '', country: '', lvl: lvl || 'normal' }; }
function worldProfile(w, slot, lvlBase) { var lk = lookFromSeed(w.user); return { name: w.user, f: w.f, initial: w.user.charAt(0).toUpperCase(), av: AVS[lk.bg], look: lk, kind: 'human', flag: FLAGS[w.cc], country: w.country, gx: w.x, gy: w.y, level: Math.max(1, (lvlBase || 5) + Math.round(Math.random() * 6 - 3)) }; }
/* a profile saved by an older version can miss newer fields: fill every missing or wrongly typed one from a fresh profile */
function fillProfile(base, saved) { Object.keys(saved || {}).forEach(function (k) { var dv = base[k], sv = saved[k];
  if (sv == null) return;
  if (Array.isArray(dv)) { if (Array.isArray(sv)) base[k] = sv; return; }
  if (dv && typeof dv === 'object') { if (sv && typeof sv === 'object' && !Array.isArray(sv)) base[k] = fillProfile(Object.assign({}, dv), sv); return; }
  if (dv != null && typeof dv !== typeof sv) return;
  base[k] = sv; }); return base; }
function newProfile() {
  return { v: 1, created: false, name: '', av: 1, look: { head: 0, skin: 1, eyes: 0, mouth: 0, hair: 1, hc: 1, acc: 0, bg: 1 }, cc: 'SI', xp: 0, coins: 200, noAds: false, ads: { day: -1, n: 0 }, sinceAd: 0, botRel: {},
    owned: { back: ['midnight'], table: ['midnight'], emote: BASE_EMOTES.slice(), fx: ['confetti'] }, eq: { back: 'midnight', table: 'midnight', fx: 'confetti' }, friends: [], recent: [], tutDone: false,
    stats: { games: 0, wins: 0, catches: 0, bestChain: 0, jumps: 0, cups: 0, twists: 0 },
    quests: { day: -1, list: [] }, streak: { count: 0, last: -1, freezeWeek: -1, claimed: [] },
    season: { n: 0, xp: 0, lp: 0, claimed: [] }, week: { n: 0, score: 0 }, invite: { code: '', joined: false }, hof: [] };
}
function randomNick() { return NICK_A[Math.floor(Math.random() * NICK_A.length)] + NICK_B[Math.floor(Math.random() * NICK_B.length)] + Math.floor(10 + Math.random() * 89); }

/* ---------- avatars: geometric faces ---------- */
function cpath(x, y, r) { return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0Z'; }
function epath(x, y, rx, ry) { return 'M' + (x - rx) + ' ' + y + 'a' + rx + ' ' + ry + ' 0 1 0 ' + (2 * rx) + ' 0a' + rx + ' ' + ry + ' 0 1 0 ' + (-2 * rx) + ' 0Z'; }
function rrpath(x, y, w, h, r) { return 'M' + (x + r) + ' ' + y + 'h' + (w - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + r + 'v' + (h - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + (-r) + ' ' + r + 'h' + (-(w - 2 * r)) + 'a' + r + ' ' + r + ' 0 0 1 ' + (-r) + ' ' + (-r) + 'v' + (-(h - 2 * r)) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + (-r) + 'Z'; }
var FACE = {
  heads: [{ n: 'Round', d: cpath(50, 58, 27) }, { n: 'Oval', d: epath(50, 58, 23, 29) }, { n: 'Square', d: rrpath(24, 31, 52, 54, 17) }],
  skins: [{ n: 'Porcelain', c: '#FFDCC7' }, { n: 'Sand', c: '#F1C29B' }, { n: 'Honey', c: '#D9A273' }, { n: 'Caramel', c: '#B07A4F' }, { n: 'Cocoa', c: '#7E5236' }, { n: 'Espresso', c: '#58391F' }],
  eyes: [{ n: 'Dots', ink: cpath(40, 56, 4) + cpath(60, 56, 4), line: '' }, { n: 'Big', ink: epath(40, 56, 4, 6) + epath(60, 56, 4, 6), line: '' },
    { n: 'Sleepy', ink: '', line: 'M35 57h10M55 57h10' }, { n: 'Happy', ink: '', line: 'M35 58q5-6 10 0M55 58q5-6 10 0' }, { n: 'Wink', ink: cpath(40, 56, 4), line: 'M55 57q5-4 10 0' }],
  mouths: [{ n: 'Smile', ink: '', line: 'M42 69q8 7 16 0' }, { n: 'Grin', ink: 'M40 68h20q0 10-10 10q-10 0-10-10Z', line: '' }, { n: 'Straight', ink: '', line: 'M43 71h14' },
    { n: 'Surprised', ink: epath(50, 71, 3.5, 4.5), line: '' }, { n: 'Smirk', ink: '', line: 'M43 71q9 2 15-4' }],
  hairs: [{ n: 'None', f: '', b: '' }, { n: 'Short', f: 'M23 56Q23 26 50 26Q77 26 77 56Q70 40 50 40Q30 40 23 56Z', b: '' },
    { n: 'Spiky', f: 'M24 52L27 29L36 39L42 22L50 37L58 22L64 39L73 29L76 52Q66 40 50 40Q34 40 24 52Z', b: '' },
    { n: 'Long', f: 'M23 54Q24 26 50 26Q76 26 77 54Q66 36 50 38Q34 36 23 54Z', b: rrpath(19, 27, 62, 64, 22) },
    { n: 'Bun', f: 'M23 56Q23 28 50 28Q77 28 77 56Q70 41 50 41Q30 41 23 56Z', b: cpath(50, 22, 11) },
    { n: 'Curly', f: cpath(29, 43, 9) + cpath(39, 34, 10) + cpath(51, 30, 10) + cpath(63, 34, 10) + cpath(72, 43, 9), b: '' },
    { n: 'Mohawk', f: 'M44 42L45 16Q50 12 55 16L56 42Z', b: '' }],
  hairColors: [{ n: 'Black', c: '#2B2118' }, { n: 'Brown', c: '#6B4226' }, { n: 'Blond', c: '#E7C26A' }, { n: 'Ginger', c: '#C2452D' }, { n: 'Silver', c: '#E3E5EE' }, { n: 'Violet', c: '#AC8FFF' }, { n: 'Teal', c: '#34D1BF' }, { n: 'Coral', c: '#FF7A66' }],
  accs: [{ n: 'None', f: '', s: '', c: '' }, { n: 'Glasses', f: '', s: cpath(40, 56, 7.5) + cpath(60, 56, 7.5) + 'M47.5 56h5', c: '' },
    { n: 'Shades', f: 'M31 50h17v8q0 6-8.5 6q-8.5 0-8.5-6ZM52 50h17v8q0 6-8.5 6q-8.5 0-8.5-6Z', s: 'M48 53h4', c: '#0E1433' },
    { n: 'Cap', f: 'M22 47Q23 21 50 21Q77 21 78 47ZM70 44h19q0 6-7 6H70Z', s: '', c: '#FFC447' },
    { n: 'Headband', f: 'M24 43Q50 31 76 43L76 50Q50 38 24 50Z', s: '', c: '#FF7A66' }]
};
var BG_NAMES = ['Coral', 'Teal', 'Violet', 'Amber', 'Rose', 'Sky', 'Lime', 'Sand'];
var LOOK_KEYS = [['head', 'heads', 'Face'], ['eyes', 'eyes', 'Eyes'], ['mouth', 'mouths', 'Mouth'], ['hair', 'hairs', 'Hair'], ['acc', 'accs', 'Extra']];
function hashStr(s) { var h = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function lookFromSeed(seed) {
  var r = TW.rng(hashStr(seed) % 100000 + 1), pick = function (n) { return Math.floor(r() * n); };
  return { head: pick(3), skin: pick(6), eyes: pick(5), mouth: pick(5), hair: 1 + pick(6), hc: pick(8), acc: r() < 0.55 ? 0 : 1 + pick(4), bg: pick(8) };
}
function faceView(look) {
  if (!look) return { head: '', skin: 'transparent', ink: '', line: '', hairF: '', hairB: '', hc: 'transparent', accF: '', accS: '', ac: 'transparent' };
  var e = FACE.eyes[look.eyes] || FACE.eyes[0], m = FACE.mouths[look.mouth] || FACE.mouths[0], h = FACE.hairs[look.hair] || FACE.hairs[0], a = FACE.accs[look.acc] || FACE.accs[0];
  return { head: (FACE.heads[look.head] || FACE.heads[0]).d, skin: (FACE.skins[look.skin] || FACE.skins[0]).c, ink: e.ink + m.ink, line: e.line + m.line,
    hairF: h.f, hairB: h.b, hc: (FACE.hairColors[look.hc] || FACE.hairColors[0]).c, accF: a.f, accS: a.s, ac: a.c || 'transparent' };
}
var AD_PRE_S = 6, AD_POST_S = 5, AD_REWARD_S = 8, REWARD_COINS = 50, REWARD_PER_DAY = 3;

/* ---------- live-ops config (edited in the Admin panel, saved in this browser) ---------- */
var CFG_DEFAULTS = {
  rules: { rounds: 7, qSec: 10, photoSec: 2, audioSec: 15, minPts: 10, maxPts: 20, lastDouble: true, floorSec: 30, floorPenalty: 3, revealMs: 1600, exitLp: 0 },
  econ: { startCoins: 200, xpBase: 40, xpCorrect: 0, xpWin: 100, coinBase: 10, coinWin: 30, perfectCoins: 50, practicePct: 60, practiceCoinPct: 50, cupCoins: 500, cupXp: 300, questXp: 50, topicDayMult: 2 },
  shop: { prices: {}, off: {} },
  ads: { enabled: true, freeGames: 3, preSec: 6, postSec: 5, postEvery: 2, rewardSec: 8, rewardCoins: 50, rewardPerDay: 3, banner: true, house: true,
    net: { on: true, test: true, npa: false, pubId: 'ca-pub-0000000000000000', banner: '', inter: '', reward: '' }, campaigns: [] },
  events: { chaos: true, chaosTimer: 5, chaosMult: 2, cup: true, cupDay: 6, cupStart: 20, cupEnd: 23, holidays: true },
  quests: { off: {}, rewards: {} },
  leagues: { silver: 100, gold: 250, diamond: 450, twist: 700, win: 25, second: 10, loss: 5, botHalf: true },
  bots: { skillAdj: 0, chat: true, off: {} },
  topics: { off: {}, sponsor: {}, ofDay: '', custom: [] },
  questions: { off: {}, edit: {}, add: {} },
  announce: { on: false, text: '', kind: 'info' }
};
function deepMerge(a, b) { var o = JSON.parse(JSON.stringify(a)); if (!b) return o; Object.keys(b).forEach(function (k) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && o[k] && typeof o[k] === 'object') o[k] = deepMerge(o[k], b[k]); else o[k] = b[k]; }); return o; }
/* ---------- ad waterfall: direct campaign → Google → house promo ---------- */
function isoDay(t) { var d = new Date(t); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function pickAd(cfg, place, ctx) {
  var A = cfg.ads, today = ctx.today, st = ctx.stats || {}, cc = String(ctx.cc || '').toUpperCase(), pool = [], tot = 0;
  if (place !== 'reward') (A.campaigns || []).forEach(function (c) {
    if (!c.on || !c.img || (c.place !== place && c.place !== 'both')) return;
    if (c.from && today < c.from || c.to && today > c.to) return;
    var cs = (c.cc || '').toUpperCase().split(/[\s,]+/).filter(Boolean); if (cs.length && cs.indexOf(cc) < 0) return;
    var s = st[c.id] || {}, td = (s.d && s.d[today]) || 0;
    if (c.cap && td >= c.cap) return; if (c.perUser && (s.me && s.me[today] || 0) >= c.perUser) return;
    var w = Math.max(1, c.weight || 1); pool.push({ c: c, w: w }); tot += w;
  });
  if (pool.length) { var r = (ctx.rand != null ? ctx.rand : Math.random()) * tot; for (var i = 0; i < pool.length; i++) { r -= pool[i].w; if (r < 0) return { src: 'direct', c: pool[i].c }; } return { src: 'direct', c: pool[0].c }; }
  if (A.net.on && A.net.pubId) return { src: 'google', slot: A.net[place] || '', test: A.net.test, npa: A.net.npa };
  if (A.house && place !== 'reward') return { src: 'house' };
  return null;
}
var CFG = deepMerge(CFG_DEFAULTS, null);
function loadCfg() {
  try { var raw = JSON.parse(window.localStorage.getItem('bb-admin') || 'null'); if (raw && raw.cfg) CFG = deepMerge(CFG_DEFAULTS, raw.cfg); } catch (e) { }
  try { applyCustomTopics(CFG); } catch (e) { }
  var A = CFG.ads; AD_PRE_S = A.preSec; AD_POST_S = A.postSec; AD_REWARD_S = A.rewardSec; REWARD_COINS = A.rewardCoins; REWARD_PER_DAY = A.rewardPerDay;
  var L = CFG.leagues; LEAGUES[1].min = L.silver; LEAGUES[2].min = L.gold; LEAGUES[3].min = L.diamond; LEAGUES[4].min = L.twist;
  [BACKS, TABLES, EMOTES, FXS].forEach(function (list) { list.forEach(function (it) { if (it._p === undefined) it._p = it.price; var pp = CFG.shop.prices[it.id]; it.price = pp != null && it._p != null ? pp : it._p; it.off = !!CFG.shop.off[it.id]; }); });
  QUEST_POOL.forEach(function (q) { if (q._r === undefined) q._r = q.r; q.r = CFG.quests.rewards[q.id] != null ? CFG.quests.rewards[q.id] : q._r; q.off = !!CFG.quests.off[q.id]; });
  PERSONAS.forEach(function (x) { x.off = !!CFG.bots.off[x.id]; });
}

/* ---------- computer personalities ---------- */
var PERSONAS = [
  { id: 'avenger', name: 'Ada', title: 'The Professor', q: { skill: 0.8, speed: 5 }, t: { aggr: 0.6, rev: 0.95, hoard: 0.4, chaos: 0.3, chat: 0.7 } },
  { id: 'calc', name: 'Max', title: 'The Calculator', q: { skill: 0.74, speed: 4.4 }, t: { aggr: 0.4, rev: 0.25, hoard: 0.9, chaos: 0.1, chat: 0.3 } },
  { id: 'chaos', name: 'Ivy', title: 'Speed Demon', q: { skill: 0.58, speed: 2.3 }, t: { aggr: 0.9, rev: 0.5, hoard: 0.1, chaos: 0.95, chat: 0.85 } },
  { id: 'hoard', name: 'Rex', title: 'Lucky Guesser', q: { skill: 0.48, speed: 3.4 }, t: { aggr: 0.3, rev: 0.45, hoard: 1, chaos: 0.2, chat: 0.35 } },
  { id: 'prov', name: 'Zoe', title: 'The Provoker', q: { skill: 0.66, speed: 3.8 }, t: { aggr: 0.75, rev: 0.6, hoard: 0.5, chaos: 0.5, chat: 1 } }
];
var PERSONA_LOOK = { avenger: { head: 1, skin: 2, eyes: 4, mouth: 4, hair: 3, hc: 3, acc: 0, bg: 0 }, calc: { head: 2, skin: 0, eyes: 0, mouth: 2, hair: 1, hc: 1, acc: 1, bg: 5 },
  chaos: { head: 0, skin: 3, eyes: 1, mouth: 1, hair: 5, hc: 5, acc: 4, bg: 6 }, hoard: { head: 2, skin: 4, eyes: 2, mouth: 4, hair: 0, hc: 0, acc: 3, bg: 3 },
  prov: { head: 1, skin: 1, eyes: 3, mouth: 1, hair: 6, hc: 7, acc: 2, bg: 2 } };
var LINES = {
  hit: { _: ['Seriously?', 'Noted, {name}.', 'Oh, it’s on.', 'That’s going in the book.'], avenger: ['You’ll regret that, {name}.', 'Revenge is best served fast.'], calc: ['Statistically annoying.', 'Recalculating…'], chaos: ['LOL okay.', 'Chaos accepted!'], hoard: ['I’ll remember this.', 'Keep them coming. I’m saving up.'], prov: ['Is that all you’ve got?', 'Cute, {name}.'] },
  revenge: { _: ['Told you, {name}.', 'Payback!', 'Remember that last question? Me too.'], avenger: ['Balance restored.', 'We’re even now, {name}. Almost.'], prov: ['How does it feel, {name}?'] },
  caught: { _: ['Ugh!', 'Wasn’t looking!', 'Fine. FINE.'], calc: ['Rounding error.'], chaos: ['Worth it.'], prov: ['Lucky catch.'] },
  catcher: { _: ['Gotcha, {name}!', 'Eyes everywhere.', 'TWIST! means TWIST!'], calc: ['Predictable.'], prov: ['Too slow, {name}.'] },
  last: { _: ['One left. Sweat.', 'Almost there…'], hoard: ['Saved the best for last.'], prov: ['Start panicking, {name}.'] },
  won: { _: ['GG, see you next round.', 'Too easy.'], calc: ['As calculated.'], chaos: ['Did I just win?!'], prov: ['Bow.'] },
  lost: { _: ['GG {name}.', 'Next time.', 'Rematch. Now.'], avenger: ['This isn’t over, {name}.'], calc: ['Variance.'] },
  grudge: { _: ['We meet again, {name}.', 'Remember last game, {name}?'], avenger: ['I haven’t forgotten, {name}.'], prov: ['Back for more, {name}?'] }
};
function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) * 1.15; }

/* ---------- quiz bank ---------- */
var OPT_C = ['coral', 'teal', 'amber', 'violet'];
function applyCustomTopics(cfg) {
  var list = (cfg && cfg.topics && cfg.topics.custom) || [];
  list.forEach(function (c) {
    if (!c || !c.id || !c.name) return; var t = topicById(c.id);
    if (!t) { t = { id: c.id, q: [], custom: true }; TOPICS.push(t); }
    t.name = c.name; t.cat = c.cat || 'Culture'; t.hue = c.color || 'coral'; t.ic = c.ic || 'bulb'; t.cover = c.cover || ''; t.color = c.color || ''; t.desc = c.desc || '';
    if (t.cat && !CAT_INFO[t.cat]) CAT_INFO[t.cat] = c.catDesc || '';
  });
}
function guessCC() { try { var l = (navigator.language || 'en-SI').split('-')[1]; if (l && FLAGS[l.toUpperCase()]) return l.toUpperCase(); } catch (e) { } return 'SI'; }
var EDITOR_PICKS = ['flags', 'dinosaurs', 'heroes', 'chess', 'eurovision', 'coffee', 'space', 'egypt', 'internet', 'myth', 'oceans', 'sitcoms', 'f1', 'landmarks'];
var START_IDS = ['movies', 'animals', 'capitals', 'football', 'space', 'pop', 'food', 'history', 'games', 'flags', 'dinosaurs', 'heroes'];
function topicById(id) { for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].id === id) return TOPICS[i]; return null; }
function bankFor(cfg, tid) {
  var t = topicById(tid); if (!t) return [];
  var Q = cfg.questions, out = [];
  t.q.forEach(function (q, i) { var id = tid + '-' + i; if (Q.off[id]) return; var e = Q.edit[id], m0 = q[6] && typeof q[6] === 'object' ? q[6] : null, m = (e && e[6]) || m0; out.push({ id: id, q: e ? e[0] : q[0], a: e ? e[1] : q[1], w: e ? [e[2], e[3], e[4]] : [q[2], q[3], q[4]], d: e ? e[5] || q[5] : q[5], tune: m0 ? undefined : q[6], img: m && m.img ? imgUrl(m.img) : '', qt: m && m.img ? m.type || 'photo_text' : 'text', alt: (m && m.alt) || '' }); });
  (Q.add[tid] || []).forEach(function (q, i) { if (q.off) return; out.push({ id: tid + '-n' + i, q: q.q || '', a: q.a, w: [q.w1, q.w2, q.w3], d: q.d || 2, img: q.img ? imgUrl(q.img) : '', qt: q.img ? q.type || 'photo_text' : 'text', alt: q.alt || '' }); });
  return out;
}
/* question picking: easy to hard, fresh for everyone at the table first */
function levelPlan(n) { if (n <= 3) return [1, 1, 2].slice(0, n); var n1 = Math.round(n * 2 / 7), n3 = Math.round(n * 2 / 7), n2 = n - n1 - n3, out = []; for (var i = 0; i < n1; i++) out.push(1); for (i = 0; i < n2; i++) out.push(2); for (i = 0; i < n3; i++) out.push(3); return out; }
function oppSeen(name, qid, lvl, now) { var h = hashStr(String(name) + '|' + qid), pct = Math.min(70, 8 + (lvl || 3) * 4); return (h % 100) < pct ? now - (1 + (h >>> 7) % 60) * 864e5 : 0; }
function seenInfo(qid, mySeen, opps, now) { var times = [mySeen[qid] || 0].concat(opps.map(function (o) { return o.seen ? o.seen[qid] || 0 : oppSeen(o.name, qid, o.level, now); })), seenBy = times.filter(function (t) { return t > 0; }).length; return { tier: seenBy, mine: times[0] > 0 ? 1 : 0, last: Math.max.apply(null, times) }; }
function rankQs(list, mySeen, opps, now, rr) { var rnd = {}; list.forEach(function (q) { rnd[q.id] = rr(); }); var info = {}; list.forEach(function (q) { info[q.id] = seenInfo(q.id, mySeen, opps, now); });
  return list.slice().sort(function (a, b) { var A = info[a.id], B = info[b.id]; if (A.tier !== B.tier) return A.tier - B.tier; if (A.mine !== B.mine) return A.mine - B.mine; if (A.tier > 0 && A.last !== B.last) return A.last - B.last; return rnd[a.id] - rnd[b.id]; }); }
function pickPack(bank, n, mySeen, opps, now, rr) { var plan = levelPlan(n), used = {}, out = [], ranked = rankQs(bank, mySeen || {}, opps || [], now, rr || Math.random);
  plan.forEach(function (L) { var pick = null; for (var dist = 0; dist <= 2 && !pick; dist++) { for (var i = 0; i < ranked.length; i++) { var q = ranked[i], d = q.d || 2; if (!used[q.id] && Math.abs(d - L) === dist && (dist === 0 || d <= L || !ranked.some(function (x) { return !used[x.id] && Math.abs((x.d || 2) - L) === dist && (x.d || 2) < L; }))) { pick = q; break; } } } if (pick) { used[pick.id] = 1; out.push(pick); } });
  return out.sort(function (a, b) { return (a.d || 2) - (b.d || 2); }); }
function floorOrder(bank, mySeen, opps, now) { var ranked = rankQs(bank, mySeen || {}, opps || [], now, Math.random), by = { 1: [], 2: [], 3: [] }; ranked.forEach(function (q) { by[Math.min(3, Math.max(1, q.d || 2))].push(q); });
  var out = [], take = function (L, k) { for (var i = 0; i < k && by[L].length; i++) out.push(by[L].shift()); }; take(1, 3); take(2, 5); while (by[1].length + by[2].length + by[3].length) { take(2, 1); take(3, 2); if (!by[2].length && !by[3].length) take(1, 3); } return out; }
function tLvl(xp) { return Math.floor(Math.sqrt((xp || 0) / 40)) + 1; }
function parseTune(s) { var NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 }; return s.split(' ').map(function (tok) { var p = tok.split(':'), len = p[1] ? parseFloat(p[1]) : 1; if (p[0] === '-') return { f: 0, l: len }; var m = /^([A-G]#?)(\d)$/.exec(p[0]); var midi = 12 * (+m[2] + 1) + NOTE[m[1]]; return { f: 440 * Math.pow(2, (midi - 69) / 12), l: len }; }); }
var TOPIC_ICON = { globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9M12 3C9.5 5.6 8.2 8.6 8.2 12s1.3 6.4 3.8 9',
  mountain: 'M3 19l6-10 4 6 2-3 6 7z', planet: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM4 15.5c-2 2.3 1.2 3.5 8 1.3s10.3-5.6 8.2-7.6c-.7-.7-2.2-.7-4 0',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z', paw: 'M8 10a1.8 2.2 0 1 0 0-.1zM16 10a1.8 2.2 0 1 0 0-.1zM5 14a1.6 2 0 1 0 0-.1zM19 14a1.6 2 0 1 0 0-.1zM12 13c-3 0-5 3-5 5s2 2 5 1 5 1 5-1-2-5-5-5z',
  ball: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5l4 3-1.5 4.5h-5L8 10.5zM12 3v4.5M21 10.5l-5 0M3 10.5h5M6.5 19l3-4M17.5 19l-3-4',
  rings: 'M7 11a3 3 0 1 0 0-.1zM12 11a3 3 0 1 0 0-.1zM17 11a3 3 0 1 0 0-.1zM9.5 14a3 3 0 1 0 0-.1zM14.5 14a3 3 0 1 0 0-.1z',
  film: 'M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4', tv: 'M4 7h16v11H4zM9 3l3 4 3-4', mic: 'M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zM6 11a6 6 0 0 0 12 0M12 17v4',
  cassette: 'M3 6h18v12H3zM8 12a1.5 1.5 0 1 0 0-.1zM16 12a1.5 1.5 0 1 0 0-.1zM7 18l2-3h6l2 3', column: 'M4 20h16M6 17h12M7 9v8M12 9v8M17 9v8M4 9h16L12 4z',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z', cup: 'M5 8h12v5a6 6 0 0 1-12 0zM17 9h1.5a2.5 2.5 0 0 1 0 5H17M8 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3',
  brush: 'M14 4l6 6-8 8H6v-6zM4 20l2-2', book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7', pad: 'M7 9h10a4 4 0 0 1 4 4v1a3 3 0 0 1-5.4 1.8L14 14h-4l-1.6 1.8A3 3 0 0 1 3 14v-1a4 4 0 0 1 4-4zM8 11v3M6.5 12.5h3',
  atom: 'M12 13a1 1 0 1 0 0-.1zM12 21c2.2 0 4-4 4-9s-1.8-9-4-9-4 4-4 9 1.8 9 4 9zM4.2 16.5c1.1 1.9 5.5 1.5 9.8-1s6.9-6 5.8-8-5.5-1.5-9.8 1-6.9 6-5.8 8z', abc: 'M4 17l3-10 3 10M5 14h4M13 7h3a2 2 0 0 1 0 4h-3zM13 11h3.5a2 2 0 0 1 0 4H13zM13 7v8',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5', note: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z' };

/* ---------- DUELBOLT audio ---------- */
var AUD_BASE = '/audio/';
// canvas: audio lives in the artifact's asset store (MP4/AAC); elsewhere (local, Lovable) the files under audio/
var AUD_BLOB = {}; // canvas only
var AUD_BLOB_CANVAS = { bb_mus_hard_strong: '/_blob/92a429689c6929600af13c62826d24a6', bb_sfx_floor_clock: '/_blob/0a0dbdb3781cbc598200514ab826f164', bb_sfx_floor_out: '/_blob/1a6419e2afd5b32ca00a84a3bd0122e2', bb_mus_hard: '/_blob/cd61b90134304042217a4f0bd8c3fe61', bb_mus_lobby1: '/_blob/a949ac6070f629f0de0bb733db2ec861', bb_mus_lobby2: '/_blob/0f0db2a228e131a82c18a841decbfe2a', bb_mus_quiz1: '/_blob/b449cb85b0816f071bcc4e9edd53b030', bb_mus_quiz2: '/_blob/6727118364052d71399a5793da91324b', bb_mus_tense: '/_blob/09985e5ac0b9726f806f83598e3b0a19', bb_mus_welcome1: '/_blob/d6b8c35539365273e76afe3a4812626a', bb_mus_welcome2: '/_blob/d8016c2f46d6aadb0d2847ec381016cb', bb_sfx_clock: '/_blob/cd8ce0b30febd21099dc6e4f1f4da401', bb_sfx_clock_out: '/_blob/56a411bde337bb21aa8f13b5f4834a0b', bb_sfx_clock_press: '/_blob/3ace93983e3ffbb5579bc21d2757c31c', bb_sfx_clock_switch: '/_blob/0fe596be76af4527e292f4dec18db068', bb_sfx_coin: '/_blob/70dfab5f7bb056314f0982bae173e5c6', bb_sfx_coins: '/_blob/5f68411a98676400d58df271993ed241', bb_sfx_correct1: '/_blob/745334f1967a09fb35ead58306fc7db9', bb_sfx_correct2: '/_blob/f8ba24fab32d2c6e67c8e59ea9f17ef1', bb_sfx_correct_fast: '/_blob/87bd9b00b0d3f46c7ddcaf4fb22d7c06', bb_sfx_count: '/_blob/a84a40bd053dc15ddee089b9aec24f75', bb_sfx_ding: '/_blob/d5b157cbb2018320f92c1d6243823f0a', bb_sfx_emote_get: '/_blob/c22616f6375dacbd8d913406ea0fe963', bb_sfx_emote_send: '/_blob/e38f2134c2b28a8e3068b0d10ff88fbf', bb_sfx_final_alert: '/_blob/97e87c2cd404859f95d1e46ba8d1d601', bb_sfx_go: '/_blob/50ba5ac6873f1331801a33e1c4242a69', bb_sfx_heartbeat: '/_blob/6db89a5c085256c90262ca7d4b4ea38a', bb_sfx_join: '/_blob/098d83940c1e8f2d7d30ca9ea790f9cb', bb_sfx_levelup_small: '/_blob/36cdebb5d0294027419cf3d6fbc86f36', bb_sfx_lock: '/_blob/92ca76349042736c5d27afbc31380c0e', bb_sfx_opp: '/_blob/9a7ed2bebb275e134e5d31939395e0b3', bb_sfx_pass: '/_blob/881f80c088bcb364fdfd60c8199dadf7', bb_sfx_penalty: '/_blob/b86c364cd4b771dad627c65f653e7536', bb_sfx_point: '/_blob/75d272df4309da1e5a53fc0c2ad0b14d', bb_sfx_points_land: '/_blob/340743c40bd8a60af366f6a6ef05e3df', bb_sfx_q_deal: '/_blob/de18fae4e41952704d9403a2d44b8a8f', bb_sfx_q_in: '/_blob/78195201811008082955b5d3320a0457', bb_sfx_reveal: '/_blob/7b09ccc569ecc12f900e63d6db3d8a6b', bb_sfx_reward: '/_blob/1a3c973ee67e9e95bf0628a92dae3455', bb_sfx_streak: '/_blob/d4912cfcaf672c9c04269b1d39c808b6', bb_sfx_tick: '/_blob/b5b6548df56931383c3094ad4eab91c4', bb_sfx_tick_urgent: '/_blob/d717028398c426b752c0b939df416dea', bb_sfx_timeup: '/_blob/10b634ad3e471b4baace2540c1579d4b', bb_sfx_ui_close: '/_blob/65fa663d3d830755fd71531e06372e20', bb_sfx_ui_deselect: '/_blob/70b521b21ce299692b0cd437f39c7688', bb_sfx_ui_error: '/_blob/375085064b49b1e7c70dde423b90b2aa', bb_sfx_ui_open: '/_blob/f6cf46e42c48d5cae46bbb80294f7b2b', bb_sfx_ui_play: '/_blob/ccbf1b81d9b569e1ff7cce746c1ec2c8', bb_sfx_ui_select: '/_blob/7060788807dd30c1a17dd9cbc99fceea', bb_sfx_ui_shuffle: '/_blob/5c857e28234937f93fcc1f63793559ab', bb_sfx_ui_tab: '/_blob/c8d9ffd790f321a908578d958bde6bf0', bb_sfx_ui_tap: '/_blob/5f1f48d736c3d2a5a115246a84eb5c15', bb_sfx_ui_toast: '/_blob/9e19f2d1220334463a1129fbf2c7d373', bb_sfx_ui_toggle_off: '/_blob/f06c2eaaf771b400888d5f8de8af75a9', bb_sfx_ui_toggle_on: '/_blob/b29824fdea7419e592323afb6dede9da', bb_sfx_volt1: '/_blob/c662ac7af43df470e58694b4f38880d6', bb_sfx_volt2: '/_blob/ea63c87285528c71957314137910dbec', bb_sfx_volt3: '/_blob/8c3f6c3394d7f2e3081b66c96d4ebb32', bb_sfx_wrong: '/_blob/be3767337e61fbd075d7ccf630b7a3d1', bb_st_lose: '/_blob/7a952d5e290d5ae277483c7831555460', bb_st_reveal1: '/_blob/e13012fc55dac9ae131d43b07a56d7eb', bb_st_reveal2: '/_blob/7a8c7e60e29728374262228c5a3c0454', bb_st_win1: '/_blob/ef4ac0e2f18dca8226ddb1252284b73d', bb_st_win2: '/_blob/52071c6d98194131c166c3e30f8db8de' , bb_sfx_buy: '/_blob/b905e1005047923bbd3ecc1094634417', bb_sfx_combo: '/_blob/8e2fff8dceeba7f9418bf7e8f1dc33a5', bb_sfx_copy: '/_blob/179864ae99b947f0c87b3e531d64cd50', bb_sfx_draw: '/_blob/62837762563bd9233f63d23d01a7d386', bb_sfx_equip: '/_blob/32de2438bc5fb9423a29af998b9d76d7', bb_sfx_levelup_big: '/_blob/0b5f94f42752092fda09e5256c2169ef', bb_sfx_perfect: '/_blob/528acdfe57752193c27706bfbe12bf97', bb_sfx_photo: '/_blob/9ad3088b33e8616b297ec3239ad0f868', bb_sfx_pop: '/_blob/20e0c3efa91520a4a17a26847c403f1b', bb_sfx_promote: '/_blob/c9fc1ebad27f8b42eb36ebdbba9ccfa5', bb_sfx_search_ping: '/_blob/4af06551d3557007841e3ad5d392ba44', bb_sfx_stamp: '/_blob/0e0be86719388dbee70970c8f0a3556e', bb_sfx_tour: '/_blob/6dd7da1281aa78944897084d422aaf4f', bb_sfx_vs_zap: '/_blob/a73dbbba61e71579f7f6803c58d94a71', bb_sfx_whoosh: '/_blob/3126d6f22ee78436c5843e515360affd', bb_sfx_xp_tick: '/_blob/e54471cfa3bf750064ffe57f1c62918c'};
var IMG_BLOB = {}; // canvas only
var IMG_BLOB_CANVAS = { 'cover_sample.png': '/_blob/3a83a0955ceb81fd6a8f949213f7b6c0', flag_be: '/_blob/4b64ae0b8775c93ffa9dd2f3d0716369', flag_br: '/_blob/e09400cfa969a2a1f83998f2303520b1', flag_de: '/_blob/9696357a0600da616fe495562da4c5ab', flag_fi: '/_blob/c5de1df8b1bd01f1af5985fe695a1b1c', flag_gr: '/_blob/888efc8101043504981f76a95dd1335a', flag_ie: '/_blob/5fb8008ce0ee56dcdb56f968ca2c4dfb', flag_it: '/_blob/ee155ff37ca1ab3c8c8c02e6c596a9e1', flag_jp: '/_blob/3ef65b1ad7d170d44093448a44561da6', flag_ng: '/_blob/3d26fec36535e760ba142faa8097418d', flag_nl: '/_blob/b7f8e3c44049d645dc8fa739c393d7a0', flag_no: '/_blob/c893c822cf0320b52844596f15da5232', flag_pl: '/_blob/3981fcd05f61aacbc66392dd60d2e317', flag_se: '/_blob/e15626504b45d6a5521436c2dc8988e4', flag_ua: '/_blob/76b24279f96219201c275e2c1d846f01' };
function imgUrl(f) { if (!f) return ''; if (/^(data:|https?:|\/)/.test(f)) return f; var local = /^(localhost|127\.)/.test(location.hostname); return !local && IMG_BLOB[f] ? IMG_BLOB[f] : '/img/' + f + (/\.[a-z]+$/.test(f) ? '' : '.jpg'); }
function audUrl(f) { var local = /^(localhost|127\.)/.test(location.hostname); return !local && AUD_BLOB[f] ? AUD_BLOB[f] : AUD_BASE + f + '.m4a'; }
var SFX_PACK = null;
function sfxPack() { if (!SFX_PACK) SFX_PACK = fetch('/audio/sfx.pack').then(function (r) { if (!r.ok) throw new Error('no pack'); return r.arrayBuffer(); }).then(function (ab) { var n = new DataView(ab).getUint32(0, true), idx = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))); return { ab: ab, idx: idx, base: 4 + n }; }).catch(function () { return null; }); return SFX_PACK; }
function audBytes(f) { return sfxPack().then(function (P) { var e = P && P.idx[f]; if (e) return P.ab.slice(P.base + e[0], P.base + e[0] + e[1]); return fetch(audUrl(f)).then(function (r) { return r.arrayBuffer(); }); }); }
var SFX_DEF = {
  tap: ['bb_sfx_ui_tap', 0.5], play: ['bb_sfx_ui_play', 0.8], tab: ['bb_sfx_ui_tab', 0.45], open: ['bb_sfx_ui_open', 0.45], close: ['bb_sfx_ui_close', 0.4],
  on: ['bb_sfx_ui_toggle_on', 0.5], off: ['bb_sfx_ui_toggle_off', 0.45], select: ['bb_sfx_ui_select', 0.55], deselect: ['bb_sfx_ui_deselect', 0.45],
  error: ['bb_sfx_ui_error', 0.5], toast: ['bb_sfx_ui_toast', 0.4], shuffle: ['bb_sfx_ui_shuffle', 0.7], join: ['bb_sfx_join', 0.55], count: ['bb_sfx_count', 0.7],
  go: ['bb_sfx_go', 0.85], swap: ['bb_sfx_clock_switch', 0.75], qin: ['bb_sfx_q_in', 0.5], deal: ['bb_sfx_q_deal', 0.35], lock: ['bb_sfx_lock', 0.65], correct: [['bb_sfx_correct1', 'bb_sfx_correct2'], 0.75],
  fast: ['bb_sfx_correct_fast', 0.85], wrong: ['bb_sfx_wrong', 0.5], timeup: ['bb_sfx_timeup', 0.55], tick: ['bb_sfx_tick', 0.4], urgent: ['bb_sfx_tick_urgent', 0.6],
  opp: ['bb_sfx_opp', 0.4], reveal: ['bb_sfx_reveal', 0.55], point: ['bb_sfx_point', 0.3], land: ['bb_sfx_points_land', 0.6], finalq: ['bb_sfx_final_alert', 0.8],
  clock: ['bb_sfx_clock', 0.4], press: ['bb_sfx_clock_press', 0.65], pass: ['bb_sfx_pass', 0.55], penalty: ['bb_sfx_penalty', 0.7], heart: ['bb_sfx_heartbeat', 0.7],
  clockout: ['bb_sfx_clock_out', 0.8], floorclock: ['bb_sfx_floor_clock', 0.3], floorstrong: ['bb_mus_hard_strong', 1], floorout: ['bb_sfx_floor_out', 0.9], esend: ['bb_sfx_emote_send', 0.5], eget: ['bb_sfx_emote_get', 0.5], coin: ['bb_sfx_coin', 0.5], coins: ['bb_sfx_coins', 0.6],
  ding: ['bb_sfx_ding', 0.6], streak: ['bb_sfx_streak', 0.75], reward: ['bb_sfx_reward', 0.75], lvlsmall: ['bb_sfx_levelup_small', 0.7], volt: [['bb_sfx_volt1', 'bb_sfx_volt2', 'bb_sfx_volt3'], 0.55],
  whoosh: ['bb_sfx_whoosh', 0.7], vszap: ['bb_sfx_vs_zap', 0.75], stamp: ['bb_sfx_stamp', 0.75], pop: ['bb_sfx_pop', 0.7], buy: ['bb_sfx_buy', 0.75], equip: ['bb_sfx_equip', 0.6],
  ping: ['bb_sfx_search_ping', 0.45], combo: ['bb_sfx_combo', 0.7], lvlbig: ['bb_sfx_levelup_big', 0.85, 1], promote: ['bb_sfx_promote', 0.85, 1], xptick: ['bb_sfx_xp_tick', 0.35],
  copy: ['bb_sfx_copy', 0.55], photo: ['bb_sfx_photo', 0.55], tour: ['bb_sfx_tour', 0.5], draw: ['bb_sfx_draw', 0.75, 1], perfect: ['bb_sfx_perfect', 0.85, 1],
  win: [['bb_st_win1', 'bb_st_win2'], 0.9, 1], lose: ['bb_st_lose', 0.85, 1], found: ['bb_st_reveal1', 0.85, 1], bigreveal: ['bb_st_reveal2', 0.9, 1]
};
var MUSIC_DEF = { hub: ['bb_mus_welcome1', 'bb_mus_welcome2'], lobby: ['bb_mus_lobby1', 'bb_mus_lobby2'], quiz: ['bb_mus_quiz1', 'bb_mus_quiz2'], tense: ['bb_mus_tense'], hard: ['bb_mus_hard'] };
/* Floor music: HARD light part, then the strong part from 1:32 timed so its peak (2:01) lands on the losing clock's zero */
var FM = { strongAt: 92.0, climax: 121.0, beat: 0.53182, bar: 2.12728, loopFrom: 88.6, loopTo: 54.463, trigger: 10 };
var FLOOR_LOOP = 32.011088, FLOOR_TICK = FLOOR_LOOP / 32, FLOOR_LEAD = 0.00698;
var SFX_PRELOAD = ['floorclock', 'floorout', 'lvlbig', 'promote', 'buy', 'equip', 'copy', 'tour', 'draw', 'perfect', 'pop', 'ping', 'whoosh', 'vszap', 'stamp', 'combo', 'photo', 'xptick', 'swap', 'tap', 'play', 'tab', 'open', 'close', 'select', 'deselect', 'error', 'toast', 'shuffle', 'join', 'count', 'go', 'qin', 'deal', 'lock', 'correct', 'fast', 'wrong', 'timeup', 'tick', 'urgent', 'opp', 'reveal', 'point', 'land', 'finalq', 'win', 'lose', 'found', 'bigreveal', 'coin', 'coins', 'ding', 'reward', 'streak', 'volt', 'on', 'off'];
// legacy event names used across the code → DUELBOLT sounds
var SND_MAP = { color: 'select', deal: 'deal', play: 'lock', tick: 'tick', bad: 'error', join: 'join', full: 'play', coin: 'coin', emote: 'eget', skip: 'press', twist: 'correct', win: 'win', lose: 'lose', rev: 'reveal', pen: 'penalty', draw: 'tap', chain: 'reveal', jump: 'fast' };


var LEGAL_OP = 'Five Lines Interactive (Mesko productions, radijska dejavnost, Matic Meško s.p.), Borštnikova ulica 33, 2000 Maribor, Slovenia';
var LEGAL_REG = 'Registration number 8988838000, tax number 87082624. We are not registered for VAT.';
var LEGAL_MAIL = 'info@duelbolt.app';
var LEGAL_SITE = 'duelbolt.app';
var LEGAL = {
  terms: { title: 'Terms of Use', updated: '15 December 2026', intro: 'These terms apply when you play DUELBOLT on the web or in the app. By creating a profile or playing a game you accept them.', sections: [
    { h: 'Who runs DUELBOLT', p: ['DUELBOLT (' + LEGAL_SITE + ') is run by ' + LEGAL_OP + '. ' + LEGAL_REG + ' You can reach us at ' + LEGAL_MAIL + '.'] },
    { h: 'Who can play', p: ['You need to be at least 15 years old, or have permission from a parent or guardian.', 'If you tell us you are under 15, we only show ads that are not based on you and we do not use analytics for your device.'] },
    { h: 'Your profile', p: ['Pick a nickname that does not insult anyone, impersonate someone or advertise anything. We can change or remove names that break this rule.', 'If you sign in with email or Google, keep your login to yourself. You are responsible for what happens in your account.'] },
    { h: 'Fair play', p: ['No cheating: no scripts, automated answering, multiple accounts to boost rankings, or exploiting bugs. Be decent in reactions and challenges.', 'We can reset scores, remove players from leaderboards or suspend accounts that break these rules.'] },
    { h: 'Computer opponents', p: ['When not enough players are online, you may be matched with computer-controlled opponents so you never wait long for a game. They play by the same rules, questions and timers as you.', 'When you choose Play vs Computer yourself, your opponent is always a computer player.'] },
    { h: 'Coins, XP and items', p: ['Coins, XP, levels and shop items are part of the game. They have no cash value, cannot be sold or exchanged for money, and only change how things look. They never give anyone an advantage.', 'We can adjust prices, rewards and items, and leaderboards reset on a schedule.'] },
    { h: 'Purchases', p: ['Paid features such as removing ads are sold through the app store or payment provider shown at checkout, and their terms apply to the payment. Your rights as a consumer under EU and Slovenian law stay in place.', 'Digital content starts right after purchase. When you confirm that, you lose the 14-day right of withdrawal for that purchase.'] },
    { h: 'Ads', p: ['The free version shows ads served by Google. How ad data is used is explained in the Privacy Policy.'] },
    { h: 'Questions and mistakes', p: ['We check every question, but mistakes happen. Use Report on any question you think is wrong. We may correct or remove it without changing past results.'] },
    { h: 'Our content', p: ['The DUELBOLT name, logo, design, questions, illustrations, music and sounds belong to us or our licensors. You may use them only to play the game.'] },
    { h: 'Availability', p: ['We work to keep DUELBOLT running, but we cannot promise it will always be available or free of errors. We can change, pause or end features.'] },
    { h: 'Ending your account', p: ['You can delete your account and all its data at any time in Profile › Settings › Delete account. We can suspend or close accounts that seriously or repeatedly break these terms.'] },
    { h: 'Liability', p: ['As far as the law allows, we are not liable for indirect losses or lost progress. Nothing here limits liability that cannot be limited by law, or your rights as a consumer.'] },
    { h: 'Law and disputes', p: ['Slovenian law applies. If you live in another EU country, you keep the protection of your local consumer law. Disputes go to the competent court in Maribor unless consumer law gives you another choice.'] },
    { h: 'Changes to these terms', p: ['If we change these terms, we will show a notice in the game before the new version applies.'] }
  ] },
  privacy: { title: 'Privacy Policy', updated: '15 December 2026', intro: 'This policy explains what data DUELBOLT collects, why, and what you can do about it.', sections: [
    { h: 'Who is responsible', p: ['The controller of your data is ' + LEGAL_OP + '. ' + LEGAL_REG + ' Contact: ' + LEGAL_MAIL + '.'] },
    { h: 'What we collect', p: ['Account: an anonymous account for your device when you play without signing in, your email address or Google account ID if you link one, your nickname, the look of your avatar and the country you choose.', 'Game data: answers, scores, XP, coins, levels, streaks, topics you follow, friends you add and questions you report.', 'Device and usage data: device and browser type, IP address, app events and error logs.', 'Advertising data: advertising identifiers and cookies set by Google when ads are shown.'] },
    { h: 'Why we use it', p: ['To run the game and your account, and to show leaderboards (needed to provide the service).', 'To keep the game fair and secure, and to fix errors (our legitimate interest).', 'To count visits without cookies (our legitimate interest), and to measure how the game is played (only with your consent).', 'To show ads that pay for the free version. Personalised ads are only shown with your consent; otherwise Google shows non-personalised ads.'] },
    { h: 'What other players see', p: ['Your nickname, avatar, country, level, scores and league position are visible to other players.'] },
    { h: 'Who we share data with', p: ['Lovable and Supabase host the game, our database and sign-in. Visit counts run on our own domain without cookies. When ads are on, Google provides them (AdSense on the web, AdMob in the app) and may act as an independent controller under its own privacy policy.', 'We do not sell your personal data.'] },
    { h: 'Transfers outside the EU', p: ['Some of these providers process data in the United States. Those transfers rely on the EU-US Data Privacy Framework or the European Commission’s standard contractual clauses.'] },
    { h: 'Cookies and storage', p: ['We keep your sign-in and settings in your browser so the game works; your progress is stored on our servers. Game analytics and advertising cookies are only used after you agree in the consent window we show when you first open the game. Refusing is as easy as agreeing, and you can change your choice at any time in Profile › Settings › Privacy choices.'] },
    { h: 'How long we keep it', p: ['Account and game data: while your account exists, then deleted within 30 days. Question reports: 12 months. Server logs: 90 days. Analytics data: up to 14 months.'] },
    { h: 'Your rights', p: ['You can ask for a copy of your data, correct it, delete it, limit or object to its use, and take it with you. Where we rely on consent, you can withdraw it at any time. You can delete your account and its data yourself in Profile › Settings › Delete account.', 'Write to ' + LEGAL_MAIL + '. You can also complain to the Information Commissioner of the Republic of Slovenia (www.ip-rs.si).'] },
    { h: 'Children', p: ['DUELBOLT is not meant for children under 15 without a parent’s or guardian’s permission. When you first open the game we ask whether you are 15 or older. If you are not, we turn off personalised ads and analytics for your device, and you cannot turn them on.', 'If you think a child gave us data without permission, contact us and we will delete it.'] },
    { h: 'Security', p: ['Data is encrypted in transit, and access is limited to the people who need it to run the game.'] },
    { h: 'Changes', p: ['If we change this policy, we will show a notice in the game.'] }
  ] }
};
var NAV_IC = {
  home: 'M4.5 10.2 12 3.8l7.5 6.4v9.3c0 .6-.5 1-1 1h-4.2v-5.6H9.7v5.6H5.5c-.5 0-1-.4-1-1z',
  topics: 'M4.5 8.5h11a1.5 1.5 0 0 1 1.5 1.5v9.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 19.5V10a1.5 1.5 0 0 1 1.5-1.5zM7 5h11.5A2.5 2.5 0 0 1 21 7.5V17',
  ranks: 'M3 20.5h18M4.5 20.5V15h5v5.5M9.5 20.5V10h5v10.5M14.5 20.5V13h5v7.5M12 3.4l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z',
  profile: 'M12 21a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM9.2 10.2v1.2M14.8 10.2v1.2M8.8 14.6c1.8 1.7 4.6 1.7 6.4 0'
};
var CAT_INFO = { Popular: 'What everyone is playing', Geography: 'Capitals, maps and places', Science: 'Space, the body and big ideas', Nature: 'Animals of every kind', Sport: 'Football, the Olympics and more', 'Film & TV': 'Blockbusters and binge-worthy series', Music: 'Hits, decades and tunes to name', History: 'Empires, revolutions and turning points', Lifestyle: 'Food and drink from everywhere', Culture: 'Art, books and words', Games: 'Consoles, classics and characters', Tech: 'Gadgets, the web and how things work' };
function illuView(tid) { var tc = topicById(tid); if (tc && tc.cover) { var a0 = []; a0.img = tc.cover; a0.bg = "url('" + tc.cover + "')"; return a0; } var arr = (ILLU[tid] || []).map(function (p) { var st = p[0].indexOf('s:') === 0; return { d: p[1], f: st ? 'none' : p[0], s: st ? p[0].slice(2) : 'none', w: p[2] || 3 }; }); arr.img = ''; arr.bg = 'none'; return arr; }
function topicPlays(tid) { return 400 + hashStr(tid + 'plays') % 9000; }
function topicFollowers(tid) { return 80 + hashStr(tid + 'fol') % 2400; }
var TPAL = ['coral', 'teal', 'violet', 'amber', 'sky', 'pink'];
function tColor(tid) { for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].id === tid) return TOPICS[i].color && TPAL.indexOf(TOPICS[i].color) >= 0 ? TOPICS[i].color : TPAL[(i * 5) % 6]; return 'coral'; }
var TOUR_KIND = ['Marathon', 'Showdown', 'Blitz', 'Masters'];
var HUE_CC = { blue: 'violet', mint: 'teal', violet: 'violet', coral: 'coral', amber: 'amber', pink: 'coral' };
function qCard(color, txt) { return { cls: 'card c-' + color + ' k-num', shapeD: SHAPES[SHAPE_OF[color]], big: txt, hasBig: true, isIcon: false, iconD: '', isWild: false, isWildish: false, aria: txt }; }

class Component extends React.Component {
  render() { return React.createElement(AppView, { V: this.renderVals() }); }
  constructor(props) {
    super(props);
    var self = this;
    this.H = ['toggleSound', 'toggleMuteAll', 'toggleMotion', 'toggleHaptics', 'openLobby', 'cancelLobby', 'startNowBots', 'openCpu', 'closeCpu', 'cpuBg', 'playCpu', 'openRoom', 'startRoom',
      'openRules', 'closeRules', 'rulesBg', 'goHome', 'newTable', 'drawCard', 'playPending', 'keepPending', 'cancelPick', 'cancelPickBg', 'askExit', 'cancelExit', 'exitBg', 'doExit',
      'roomHostTab', 'roomJoinTab', 'copyRoom', 'newCode', 'onCode', 'tryJoin', 'codeKey', 'pickClassic', 'pickExtreme', 'multiOne', 'multiAll', 'pressTwist', 'catchIt',
      'goProfile', 'consentAll', 'consentNone', 'consentChoose', 'consentSave', 'consentAge15', 'consentAgeUnder', 'consentToggleAds', 'consentToggleAna', 'askDelete', 'cancelDelete', 'confirmDelete', 'challengeLink', 'playDaily', 'closeShopPv', 'goQuests', 'goShop', 'editProfile', 'copyInvite', 'simInvite', 'toggleEmotes', 'onHandScroll', 'resPrimary', 'resHome', 'openShare', 'closeShare',
      'shareBg', 'doShare', 'copyShare', 'closeLevelUp', 'cancelRematch', 'cupBack', 'cupPlay', 'cupWatch', 'toggleMusic', 'claimAd', 'closeAd', 'adClick', 'bannerClick', 'watchRewardAd', 'doubleCoins', 'toggleNoAds', 'toggleCb', 'skipTutorial', 'storyLevel', 'storyStreak', 'storyLeague', 'storyCup', 'onFriendQuery', 'toggleAllRecent', 'answer0', 'answer1', 'answer2', 'answer3', 'floorPass', 'replayTune', 'closeTopic', 'topicBg', 'topicOnline', 'topicCpu', 'toggleFav', 'dismissTip', 'closeReport', 'sendReport', 'showAllTopics', 'quickPlay', 'onTopicQuery', 'clearTopicQuery', 'tabTopicsList', 'tabTours', 'openChallenge', 'closeChallenge', 'scrollRanks', 'closeInterests', 'finishInterests', 'tPrev', 'tNext', 'goTopics', 'openPicker', 'closePicker', 'pickRandom', 'pickAll', 'pickerRoom', 'pickerCpu', 'heroPlay', 'heroOpen', 'topicFloor', 'guideGo', 'guideSkip', 'tourNext', 'tourSkip', 'tourBg', 'replayGuide', 'openTerms', 'openPrivacy', 'closeLegal', 'toggleAdsP', 'toggleAna', 'startSurprise', 'startEdit', 'navPlay', 'lobbyChange', 'tutEdit', 'onBetaCode', 'betaKey', 'betaGo', 'keepEmail', 'onKeepEmail', 'keepEmailKey', 'keepEmailGo', 'closeKeep'];
    this.H.forEach(function (k) { self[k] = self[k].bind(self); });
    this.timers = []; this.gid = 0; this.lock = false; this.frozen = false; this.queue = []; this.banner = null; this.bannerK = 0;
    this.aiNote = ''; this.note = ''; this.noteK = 0; this.result = null; this.firstSeat = 0; this.pd = null; this.gi = 0; this.g = null; this.aiTimer = null;
    this.players = null; this.source = 'cpu'; this.lobby = null; this.tm = null; this.ticking = false; this.preview = null; this.lastBeep = -1;
    this.emo = {}; this.lastEmote = 0; this.gs = null; this.botLevel = 'normal'; this.chaos = false; this.cup = null; this.rematch = null; this.lvUp = null;
    this.moreL = 0; this.moreR = 0; this.toastText = ''; this.toastK = 0; this.slowmo = false; this.share = null;
    this.bootT = Date.now();
    this.osReduced = false;
    try { this.osReduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { }
    this.topicPick = null;
    var st = { topic: null, report: null, tip: true, allTopics: false, tq: '', topicsTab: 'topics', tBoard: 'global', tPeriod: 'month', challenge: false, interests: null, screen: 'hub', tab: 'play', mode: 'classic', sound: true, music: true, theme: 'dark', cb: false, motion: true, haptics: true, v: 0, picking: null, multi: null, rules: false, exit: false,
      emoteOpen: false, board: 'world', shopTab: 'table', cpu: { open: false, n: 2, lvl: 'normal' }, ob: { open: false, edit: false, name: '', look: newProfile().look, cc: 'SI' },
      room: { tab: 'host', guests: [], code: this.makeCode(), size: 2, copied: '', joinCode: '', joinMsg: '', k: 0 }, inviteCopied: '', shareMsg: '' };
    var pv = props && props.preview;
    if (!pv || pv === 'live') loadCfg();
    this.prof = newProfile();
    this.prof.coins = CFG.econ.startCoins;
    if (!pv || pv === 'live') {
      try {
        var saved = JSON.parse(window.localStorage.getItem('bb-settings') || 'null');
        if (saved) { st.sound = saved.sound !== false; st.music = saved.music !== false; st.theme = saved.theme || 'dark'; st.cb = !!saved.cb; st.motion = saved.motion !== false; st.haptics = saved.haptics !== false; st.adsP = !!saved.adsP; st.ana = !!saved.ana; st.under15 = !!saved.under15; st.consentAt = saved.consentAt || 0; if (saved.mode === 'extreme') st.mode = 'extreme'; }
        var pr = JSON.parse(window.localStorage.getItem('bb-profile') || 'null');
        if (pr && pr.v === 1) { this.prof = fillProfile(newProfile(), pr); ['favs', 'friends', 'recent', 'ch'].forEach(function (k) { if (!Array.isArray(this.prof[k])) this.prof[k] = []; }, this); if (!this.prof.owned.fx) this.prof.owned.fx = ['confetti']; if (!this.prof.eq.fx) this.prof.eq.fx = 'confetti'; this.prof.friends = this.prof.friends || []; this.prof.recent = this.prof.recent || []; if (!pr.look) { this.prof.look = lookFromSeed(this.prof.name); this.prof.look.bg = this.prof.av || 1; } }
      } catch (e) { }
      if (!st.consentAt) { st.consent = true; st.cs = { age: null, ads: false, ana: false, more: false }; }
      if (!this.prof.created) { var nk = randomNick(), PP = this.prof, lk = lookFromSeed(nk + Math.random()); PP.name = nk; PP.look = lk; PP.av = lk.bg; PP.cc = guessCC(); PP.created = true; PP.fresh = true; try { this.save(); } catch (e) { } st.start = true; try { window.__dbFresh = nk; } catch (e) { } }
      /* dev preview builds the component twice on mount: the second pass must still show the start screen for the profile the first pass just made */
      else { try { if (this.prof.fresh && window.__dbFresh === this.prof.name) st.start = true; } catch (e) { } }
    }
    if (props && props.theme) st.theme = props.theme;
    if (props && props.cb) st.cb = true;
    this.state = st;
    
    this.refreshPeriods();
    this.applyPreview(pv);
  }

  componentWillUnmount() { this.clearTimers(); this.gid++; this.bootK = (this.bootK || 0) + 1; clearTimeout(this.nameT); try { clearInterval(this.chTimer); } catch (e) { } }
  componentDidMount() { var self = this; if (!this.preview) { this.chTimer = setInterval(function () { try { self.checkChallenges(); } catch (e) { } }, 4000); this.booting = true; var bootEnd = function () { if (!self.booting) return; self.booting = false; self.bump(); }; try { document.fonts.ready.then(function () { setTimeout(bootEnd, 250); }); } catch (e) { } setTimeout(bootEnd, 1800); } var un = function () { self.audioUnlock(); }; try { document.addEventListener('pointerdown', un, { passive: true }); document.addEventListener('keydown', un); } catch (e) { } if (this.pendingTut) { this.pendingTut = false; setTimeout(function () { self.startTutorial(); }, 50); } if (!this.preview) this.netBoot(); }
  /* ---------- server (net.ts): identity, settings, consent, beta gate, delete account. XP, coins, items, quests and matches stay on the local simulation until steps 4–5. ---------- */
  netFail(e) { if (e && e.code === 'beta') { this.betaNeed = true; if (!this.state.beta) this.setState({ beta: { code: '', err: '', busy: false } }); return; } this.toast((e && e.message) || 'Something went wrong. Try again.'); }
  /* the settings that live in the server prefs; netBoot keeps a copy so a change made while the boot is still running is not overwritten by the server values */
  prefsNow() { var S = this.state, P = this.prof; return { sound: S.sound, music: S.music, theme: S.theme, cb: S.cb, motion: S.motion, haptics: S.haptics, mode: S.mode, favs: (P.favs || []).slice(), tutDone: !!P.tutDone, tourDone: !!P.tourDone }; }
  netBoot() { var self = this, k = this.bootK = (this.bootK || 0) + 1; this.prefs0 = this.prefsNow(); net.boot().then(function (r) { if (k !== self.bootK) return; self.netApply(r); }).catch(function (e) { if (k === self.bootK) self.netFail(e); }); }
  netApply(r) {
    var self = this, st = r.state || {}, pf = st.profile || {}, pv = st.private || {}, pr = net.mergePrefs(pv.prefs || {}, this.prefs0 || {}, this.prefs0 ? this.prefsNow() : {}), P = this.prof, S = {};
    this.prefs0 = null;
    this.netOn = true; this.acct = r.account || null; this.srvName = pf.username || '';
    this.betaNeed = !!(r.cfg && r.cfg.beta && r.cfg.beta.inviteOnly) && !pv.beta_ok;
    if (pf.username) {
      P.name = pf.username; P.created = true;
      if (pf.look && typeof pf.look === 'object' && Object.keys(pf.look).length) { P.look = Object.assign({}, newProfile().look, pf.look); P.av = P.look.bg; }
      if (pf.country && FLAGS[pf.country]) P.cc = pf.country;
      if (pf.renamed_at) P.renamedAt = Date.parse(pf.renamed_at);
    }
    if (Array.isArray(pr.favs)) P.favs = pr.favs.slice();
    if (typeof pr.tutDone === 'boolean') P.tutDone = pr.tutDone;
    if (typeof pr.tourDone === 'boolean') P.tourDone = pr.tourDone;
    ['sound', 'music', 'cb', 'motion', 'haptics'].forEach(function (k) { if (typeof pr[k] === 'boolean') S[k] = pr[k]; });
    if (pr.theme && !(this.props && this.props.theme)) S.theme = pr.theme;
    if (pr.mode === 'extreme' || pr.mode === 'classic') S.mode = pr.mode;
    var push = false;
    if (pv.consent_at) { S.consent = false; S.consentAt = Date.parse(pv.consent_at); S.under15 = !!pv.under15; S.adsP = !!pv.consent_ads; S.ana = !!pv.consent_analytics; net.consentUpdate(!S.under15, S.adsP, S.ana); }
    else if (this.state.consentAt) push = true;
    else { S.consent = true; if (!this.state.cs) S.cs = { age: null, ads: false, ana: false, more: false }; }
    if (P.tutDone && pf.username) S.start = false;
    this.setState(S, function () { self.save(); self.saveSettings(); try { self.syncMusic(true); } catch (e) { } if (push) self.netConsent(true); else if (pv.consent_at) self.netAfterConsent(); });
  }
  netConsent(after) { var S = this.state, self = this; if (this.preview) return; net.consentUpdate(!S.under15, !!S.adsP, !!S.ana); net.setConsent(!S.under15, !!S.adsP, !!S.ana).then(function () { if (after) self.netAfterConsent(); }, function (e) { self.netFail(e); }); }
  /* after consent: the invite code while the beta is closed, then the name on the server, then the daily roll-over */
  netAfterConsent() { if (!this.netOn) return; if (this.betaNeed) { if (!this.state.beta) this.setState({ beta: { code: '', err: '', busy: false } }); return; } this.netName(0); }
  netName(n) {
    var self = this, P = this.prof;
    if (this.srvName) { net.sync().catch(function (e) { self.netFail(e); }); return; }
    net.saveProfile(P.name, Object.assign({}, P.look), P.cc).then(function (v) {
      if (v === 'ok') { self.srvName = P.name; self.netName(0); return; }
      if (n >= 4) return;
      P.name = randomNick(); self.save(); self.bump(); self.netName(n + 1);
    }, function (e) { self.netFail(e); });
  }
  nameMsg(v) { return v === 'format' ? 'Use 3–16 letters, numbers, _ or .' : v === 'blocked' ? 'Please pick another name. This one is not allowed.' : v === 'taken' ? 'That username is taken.' : ''; }
  /* live username check while typing: the client list first, then the server */
  netNameCheck() {
    var self = this; clearTimeout(this.nameT); if (this.preview || !this.netOn) return;
    this.nameT = setTimeout(function () {
      var o = self.state.ob, nm = String(o.name || '').trim(); if (!o.open || !/^[A-Za-z0-9_.]{3,16}$/.test(nm)) return;
      var err = self.usernameError(nm); if (err) { self.setState({ ob: Object.assign({}, o, { err: err }) }); return; }
      net.checkUsername(nm).then(function (v) { var o2 = self.state.ob; if (!o2.open || String(o2.name || '').trim() !== nm) return; var m = self.nameMsg(v); if (m) self.setState({ ob: Object.assign({}, o2, { err: m }) }); }, function () { });
    }, 350);
  }
  /* closed beta: one-field invite code sheet */
  onBetaCode(e) { var b = this.state.beta; if (!b) return; this.setState({ beta: Object.assign({}, b, { err: '', code: String(e && e.target ? e.target.value : '').slice(0, 24) }) }); }
  betaKey(e) { if (e && e.key === 'Enter') this.betaGo(); }
  betaGo() {
    var self = this, b = this.state.beta, bad = 'That code does not work. Check it and try again.'; if (!b || b.busy) return;
    var code = String(b.code || '').trim(); if (!code) { this.setState({ beta: Object.assign({}, b, { err: bad }) }); this.snd('bad'); return; }
    this.setState({ beta: Object.assign({}, b, { busy: true, err: '' }) });
    net.redeemBeta(code).then(function (ok) {
      if (!ok) { self.setState({ beta: Object.assign({}, self.state.beta, { busy: false, err: bad }) }); self.snd('bad'); return; }
      self.betaNeed = false; self.sfx('play'); self.setState({ beta: null }, function () { self.netName(0); });
    }, function (e) { self.setState({ beta: Object.assign({}, self.state.beta, { busy: false, err: (e && e.message) || 'Something went wrong. Try again.' }) }); });
  }
  /* Settings › Keep your progress: link an email to the anonymous account (Google linking is off on the backend for now) */
  keepEmail() { if (this.preview || !this.netOn) return; this.sfx('open'); var A = this.acct || {}; this.setState({ keep: { email: A.pendingEmail || A.email || '', err: '', busy: false } }); }
  closeKeep() { this.sfx('close'); this.setState({ keep: null }); }
  onKeepEmail(e) { var k = this.state.keep; if (!k) return; this.setState({ keep: Object.assign({}, k, { err: '', email: String(e && e.target ? e.target.value : '').slice(0, 120) }) }); }
  keepEmailKey(e) { if (e && e.key === 'Enter') this.keepEmailGo(); }
  keepEmailGo() {
    var self = this, k = this.state.keep; if (!k || k.busy) return; var em = String(k.email || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { this.setState({ keep: Object.assign({}, k, { err: 'Enter a valid email address.' }) }); this.snd('bad'); return; }
    this.setState({ keep: Object.assign({}, k, { busy: true, err: '' }) });
    net.linkEmail(em).then(function (a) { self.acct = a; self.setState({ keep: null }); self.toast('Check your inbox and open the link to confirm ' + em + '.'); },
      function (e) { self.setState({ keep: Object.assign({}, self.state.keep, { busy: false, err: (e && e.message) || 'Something went wrong. Try again.' }) }); });
  }
  setTheme(t) { var self = this; this.setState({ theme: t }, function () { self.saveSettings(); }); }
  openTerms() { this.sfx('open'); this.setState({ legal: 'terms' }); }
  openPrivacy() { this.sfx('open'); this.setState({ legal: 'privacy' }); }
  closeLegal() { this.sfx('close'); this.setState({ legal: null }); }
  toggleAdsP() { var self = this; if (this.state.under15) { this.toast('Personalised ads stay off for players under 15.'); return; } this.setState({ adsP: !this.state.adsP }, function () { self.saveSettings(); self.netConsent(); }); }
  /* consent window on first launch: age, ads, analytics. Refusing is one tap, like agreeing. */
  consentAge15() { this.sfx('select'); this.setState({ cs: Object.assign({}, this.state.cs, { age: 'adult' }) }); }
  consentAgeUnder() { this.sfx('select'); this.setState({ cs: Object.assign({}, this.state.cs, { age: 'child', ads: false, ana: false }) }); }
  consentChoose() { this.sfx('open'); this.setState({ cs: Object.assign({}, this.state.cs, { more: !this.state.cs.more }) }); }
  consentToggleAds() { var c = this.state.cs; if (c.age === 'child') return; this.setState({ cs: Object.assign({}, c, { ads: !c.ads }) }); }
  consentToggleAna() { var c = this.state.cs; if (c.age === 'child') return; this.setState({ cs: Object.assign({}, c, { ana: !c.ana }) }); }
  consentDone(ads, ana) { var c = this.state.cs || {}, self = this; if (!c.age) { this.setState({ cs: Object.assign({}, c, { needAge: true }) }); this.snd('bad'); return; } var kid = c.age === 'child';
    this.setState({ consent: false, adsP: kid ? false : !!ads, ana: kid ? false : !!ana, under15: kid, consentAt: this.now(), beta: this.betaNeed ? { code: '', err: '', busy: false } : null }, function () { self.saveSettings(); self.sfx('play'); self.netConsent(true); }); }
  consentAll() { this.consentDone(true, true); }
  consentNone() { this.consentDone(false, false); }
  consentSave() { var c = this.state.cs || {}; this.consentDone(!!c.ads, !!c.ana); }
  askDelete() { this.sfx('open'); this.setState({ delAsk: true }); }
  cancelDelete() { this.sfx('close'); this.setState({ delAsk: false }); }
  confirmDelete() {
    var self = this;
    /* also while the boot is still running: a local-only delete would be undone by the server state arriving a moment later */
    if (!this.preview && !this.delGo) { if (this.delBusy) return; this.delBusy = true; this.bootK = (this.bootK || 0) + 1;
      net.deleteAccount().then(function () { self.delBusy = false; self.netOn = false; self.srvName = ''; self.betaNeed = false; self.acct = null; self.delGo = true; self.confirmDelete(); self.delGo = false; self.netBoot(); },
        function (e) { self.delBusy = false; self.setState({ delAsk: false }); self.netFail(e); });
      return; }
    try { ['bb-profile', 'bb-settings', 'bb-reports', 'bb-adstats'].forEach(function (k) { window.localStorage.removeItem(k); }); } catch (e) { }
    this.clearTimers(); this.gid++; this.g = null; this.result = null; this.lobby = null;
    var PP = newProfile(), nk = randomNick(), lk = lookFromSeed(nk + Math.random()); PP.name = nk; PP.look = lk; PP.av = lk.bg; PP.cc = guessCC(); PP.created = true; PP.fresh = true; this.prof = PP; try { this.save(); } catch (e) { }
    this.setState({ delAsk: false, screen: 'hub', tab: 'play', start: true, consent: true, cs: { age: null, ads: false, ana: false, more: false }, adsP: false, ana: false, under15: false, consentAt: 0, beta: null, keep: null }, function () { });
    this.toast('Your account and its data are deleted.');
  }
  toggleAna() { var self = this; if (this.state.under15) { this.toast('Analytics stay off for players under 15.'); return; } this.setState({ ana: !this.state.ana }, function () { self.saveSettings(); self.netConsent(); }); }
  load(key, ms) { var self = this; this.busy = this.busy || {}; var tok = Date.now() + Math.random(); this.busy[key] = tok; this.bump(); setTimeout(function () { if (self.busy[key] === tok) { delete self.busy[key]; self.bump(); } }, ms); }
  isBusy(key) { return !!(this.busy && this.busy[key]); }
  toggleCb() { var self = this; this.setState({ cb: !this.state.cb }, function () { self.saveSettings(); }); }
  isLight() { var t = this.state.theme; if (t === 'light') return true; if (t === 'system') { try { return window.matchMedia('(prefers-color-scheme: light)').matches; } catch (e) { } } return false; }
  componentDidUpdate() {
    var g = this.g;
    if (!g || this.state.screen !== 'game' || this.frozen) return;
    var mine = g.turn === 0 && g.winner < 0 && !this.result;
    var key = mine ? (g.moves + ':' + (g.pending ? 1 : 0) + ':' + (g.chain ? g.chain.total : 0)) : null;
    if (key !== this.tKey) {
      this.tKey = key;
      if (key) {
        var R0 = CFG.rules, lim = this.tut ? 600000 : (this.chaos ? CFG.events.chaosTimer : g.mode === 'extreme' ? R0.timerExtreme : R0.timerClassic) * 1000;
        this.tm = { deadline: this.now() + lim, limit: lim, key: key, bonus: false };
        this.startTicker();
      } else this.tm = null;
    }
    if (this.tm && !this.tm.bonus && (this.state.picking || TW.canTwist(g, 0))) { this.tm.bonus = true; this.tm.deadline += CFG.rules.bonusSec * 1000; this.tm.limit += CFG.rules.bonusSec * 1000; }
    var rk = (mine && !this.lock) ? key : null;
    if (rk && rk !== this.revealKey) { this.revealKey = rk; this.revealPlayable(); }
    if (rk && !this.preview && !this.tut && !this.state.picking && !this.state.multi && !g.pending && rk !== this.autoKey && !TW.legalIds(g, 0).length) {
      this.autoKey = rk;
      var self = this, chain = !!g.chain;
      this.autoNote = chain ? 'No ' + (g.chain.kind === 'd2' ? '+2' : '+4') + ' to answer. Taking the chain…' : 'No match. Drawing for you…';
      this.later(function () {
        if (self.g === g && g.turn === 0 && g.winner < 0 && !self.lock && !g.pending && !self.result && !TW.legalIds(g, 0).length) { self.autoNote = ''; g.armed[0] = -1; self.drawCard('auto'); }
        else { self.autoNote = ''; self.bump(); }
      }, CFG.rules.autoDrawMs + (chain ? 300 : 0));
    }
    this.measureHand();
  }

  /* ---------- clock & persistence ---------- */
  now() { var o = this.props && this.props.today; var b = o ? Date.parse(o) : NaN; return isNaN(b) ? Date.now() : b + (Date.now() - this.bootT); }
  save() {
    if (this.preview) return;
    try { window.localStorage.setItem('bb-profile', JSON.stringify(this.prof)); } catch (e) { }
    if (this.netOn) net.savePrefs({ favs: (this.prof.favs || []).slice(), tutDone: !!this.prof.tutDone, tourDone: !!this.prof.tourDone });
  }
  saveSettings() {
    if (this.preview) return;
    try { window.localStorage.setItem('bb-settings', JSON.stringify({ sound: this.state.sound, music: this.state.music, theme: this.state.theme, cb: this.state.cb, motion: this.state.motion, haptics: this.state.haptics, mode: this.state.mode, adsP: !!this.state.adsP, ana: !!this.state.ana, under15: !!this.state.under15, consentAt: this.state.consentAt || 0 })); } catch (e) { }
    if (this.netOn) net.savePrefs({ sound: this.state.sound, music: this.state.music, theme: this.state.theme, cb: this.state.cb, motion: this.state.motion, haptics: this.state.haptics, mode: this.state.mode });
  }
  refreshPeriods() {
    var P = this.prof, t = this.now(), dn = dayNum(t);
    if (P.quests.day !== dn) {
      var beg = levelInfo(P.xp || 0).level < BEGINNER_LEVEL, r = TW.rng(dn * 31 + 7), pool = QUEST_POOL.filter(function (q) { return !q.off && (beg ? q.beg || q.id === 'win1' : !q.beg); }), pick = shuffled(pool, r).slice(0, 3);
      if (beg && !pick.some(function (q) { return q.id === 'b_play2'; })) { var bp = QUEST_POOL.filter(function (q) { return q.id === 'b_play2' && !q.off; })[0]; if (bp) pick[2] = bp; }
      P.quests = { day: dn, list: pick.map(function (q) { return { id: q.id, progress: 0, claimed: false }; }) };
    }
    var sn = Math.floor((dn - SEASON_EPOCH) / 28) + 1;
    if (P.season.n !== sn) { P.season = { n: sn, xp: 0, lp: Math.round((P.season.lp || 0) * 0.5), claimed: [] }; }
    var wk = weekNum(t);
    if (P.week.n !== wk) P.week = { n: wk, score: 0 };
    if (P.streak.last >= 0 && dn - P.streak.last > 2) { P.streak.count = 0; P.streak.claimed = []; }
    if (P.streak.last >= 0 && dn - P.streak.last === 2 && P.streak.freezeWeek === weekNum(t)) { P.streak.count = 0; P.streak.claimed = []; }
    if (!P.invite.code) P.invite.code = this.makeCode();
  }
  grant(r) {
    var P = this.prof;
    if (!r) return '';
    if (r.coins) P.coins += r.coins;
    else if (r.kind && P.owned[r.kind].indexOf(r.id) < 0) P.owned[r.kind].push(r.id);
    return rewardLabel(r);
  }
  league() { return leagueOf(this.prof.season.lp || 0); }
  events() {
    var t = this.now(), d = new Date(t), dow = d.getDay(), h = d.getHours(), mo = d.getMonth(), day = d.getDate();
    return {
      chaosLive: CFG.events.chaos && (dow === 5 || dow === 6 || dow === 0),
      cupLive: CFG.events.cup && dow === +CFG.events.cupDay && h >= CFG.events.cupStart && h < CFG.events.cupEnd,
      holiday: !CFG.events.holidays ? '' : mo === 11 ? 'winter' : (mo === 1 && day >= 10 && day <= 16) ? 'valentine' : mo === 5 ? 'summer' : '',
      dow: dow, h: h
    };
  }

  /* ---------- previews for the canvas boards ---------- */
  sampleProfile() {
    var P = newProfile();
    P.created = true; P.name = 'SwiftFox21'; P.av = 1; P.look = { head: 0, skin: 1, eyes: 3, mouth: 1, hair: 2, hc: 6, acc: 1, bg: 1 }; P.cc = 'SI'; P.xp = 1890; P.coins = 860;
    P.owned = { back: ['midnight', 'sunset', 'neon'], table: ['midnight', 'forest', 'winter'], emote: BASE_EMOTES.concat(['nice']) };
    P.eq = { back: 'sunset', table: 'midnight' };
    P.stats = { games: 48, wins: 29, correct: 251, answered: 342, perfect: 3, floor: 9, floorWins: 6, bestScore: 131, cups: 1 };
    P.done = { movies: ['movies-0', 'movies-1', 'movies-2', 'movies-4', 'movies-5'], pop: ['pop-0', 'pop-1', 'pop-2', 'pop-3', 'pop-4', 'pop-5', 'pop-6', 'pop-8'] }; P.txm = {}; P.tours = {};
    P.favs = ['pop', 'movies', 'europe', 'classical', 'space']; P.lastT = 'pop'; P.tx = { pop: 820, movies: 610, europe: 300, classical: 170, space: 120, football: 60 }; P.best = { pop: 131, movies: 112 };
    var dn = dayNum(this.now());
    P.streak = { count: 5, last: dn - 1, freezeWeek: -1, claimed: [3] };
    P.season = { n: Math.floor((dn - SEASON_EPOCH) / 28) + 1, xp: 520, lp: 280, claimed: [0, 1] };
    P.week = { n: weekNum(this.now()), score: 940 };
    P.invite = { code: 'K7Q-2MX', joined: false };
    P.hof = [{ dn: dn - 7, name: 'SwiftFox21', me: true }];
    P.friends = [{ name: 'mici_ns', cc: 'RS' }, { name: 'luka_kranj', cc: 'SI' }, { name: 'aoife_dub', cc: 'IE' }];
    P.recent = [{ name: 'aiko_rmx', cc: 'JP', at: this.now() - 25 * 60000 }, { name: 'oks_lviv', cc: 'UA', at: this.now() - 25 * 60000 }, { name: 'chidi_lagos', cc: 'NG', at: this.now() - 3 * 3600000 }];
    P.ch = [{ id: 'cs1', friend: 'mici_ns', cc: 'RS', tid: 'movies', pack: [], dir: 'in', state: 'play', them: { h: 6, s: 101 }, me: null, at: this.now() - 40 * 60000 }, { id: 'cs2', friend: 'luka_kranj', cc: 'SI', tid: 'space', pack: [], dir: 'out', state: 'done', res: 'won', me: { h: 7, s: 118 }, them: { h: 5, s: 96 }, at: this.now() - 5 * 3600000 }];
    P.owned.fx = ['confetti', 'fireworks']; P.eq.fx = 'confetti'; P.owned.back.push('flow');
    var r = TW.rng(dn * 31 + 7), pick = shuffled(QUEST_POOL.filter(function (q) { return !q.beg; }), r).slice(0, 3);
    P.quests = { day: dn, list: pick.map(function (q, i) { return { id: q.id, progress: i === 0 ? q.goal : Math.max(0, q.goal - 1), claimed: false }; }) };
    return P;
  }
  aiStepSync(g) {
    var p = g.turn, m = TW.aiMove(g, p);
    if (m.action === 'play') TW.play(g, p, m.ids || [m.cardId], m.color);
    else if (m.action === 'draw') TW.draw(g, p);
    else TW.pass(g, p);
  }
  presetPlayers() { return [this.meProfile(), worldProfile(WORLD[0], 0, 7), botProfile(1, 1, 'normal'), worldProfile(WORLD[14], 2, 7)]; }
  applyPreview(pv) {
    if (!pv || pv === 'live') return;
    this.frozen = true; this.preview = pv; this.prof = this.sampleProfile(); this.refreshPeriods();
    var S = this.state; S.sound = false;
    var map = { home: 'play', quests: 'quests', ranks: 'ranks', shop: 'shop', profile: 'profile' };
    if (map[pv]) { S.tab = map[pv]; return; }
    if (pv === 'topic') { S.tab = 'topics'; S.topic = 'pop'; return; }
    if (pv === 'topics') { S.tab = 'topics'; return; }
    if (pv === 'tours') { S.tab = 'topics'; S.topicsTab = 'tours'; var tz = this.tours(); this.prof.tours[tz[0].key] = 118; return; }
    if (pv === 'picker') { S.picker = true; return; }
    if (pv === 'challenge') { S.tab = 'topics'; S.topic = 'movies'; S.challenge = true; return; }
    if (pv === 'interests') { S.interests = ['pop', 'movies', 'space']; return; }
    if (pv === 'shopfx') { S.tab = 'shop'; S.shopTab = 'fx'; return; }
    if (pv === 'shoppv') { S.tab = 'shop'; S.shopTab = 'fx'; S.shopPv = { kind: 'fx', id: 'stars' }; return; }
    if (pv === 'start') { S.start = true; S.screen = 'hub'; return; }
    if (pv === 'onboard') { S.ob = { open: true, edit: false, name: 'SwiftFox21', look: Object.assign({}, this.prof.look), cc: 'SI' }; return; }
    if (pv === 'cpu') { S.cpu = { open: true, n: 2, lvl: 'hard' }; return; }
    if (pv === 'rules') { S.rules = true; return; }
    if (pv === 'room') { S.screen = 'room'; S.room.code = 'K7Q-2MX'; return; }
    if (pv === 'lobby' || pv === 'lobbyfull' || pv === 'ad') {
      S.screen = 'lobby'; S.mode = 'classic';
      if (pv === 'ad') this.ad = { kind: 'pre', secs: AD_PRE_S, t0: 0, frozenLeft: 4, done: false };
      var full = pv === 'lobbyfull';
      this.lobby = { t0: this.now() - (full ? 9000 : 6400), limit: 8000, frozenEl: full ? 9000 : 6400, plan: [], scan: 7, done: full, full: full,
        slots: full ? [worldProfile(WORLD[14], 0, 7)] : [null], withBots: false }; this.topicPick = 'movies';
      return;
    }
    if (pv === 'cup') { S.screen = 'cup'; this.cup = this.makeCup(TW.rng(4)); this.cup.tables[0].wins = [1, 0, 1, 0]; this.cup.game = 3; return; }
    this.players = this.presetPlayers().slice(0, 2); this.source = 'online';
    var self = this, mk = function (tid, n) { return shuffled(bankFor(CFG, tid), TW.rng(hashStr(tid) % 999 + 1)).slice(0, n).map(function (q) { var o = shuffled([q.a].concat(q.w), TW.rng(hashStr(q.id) % 999 + 1)); return { id: q.id, q: q.q || 'Photo question' + (q.alt ? ': ' + q.alt : ''), txt: q.qt === 'photo' ? '' : q.q, img: q.img || '', qt: q.qt || 'text', alt: q.alt || '', a: q.a, opts: o, right: o.indexOf(q.a), d: q.d, tune: q.tune }; }); };
    if (pv === 'guide') { this.guide = { open: true }; return; }
    if (pv === 'terms' || pv === 'privacy') { S.tab = 'profile'; S.legal = pv; return; }
    if (pv === 'game' || pv === 'reveal' || pv === 'audio' || pv === 'group' || pv === 'vs' || pv === 'coach' || pv === 'bolt' || pv === 'photo' || pv === 'photo2') {
      var tid = pv === 'audio' ? 'classical' : pv === 'photo' || pv === 'photo2' ? 'flags' : 'movies', qs = mk(tid, 7), n = pv === 'group' ? 4 : 2;
      if (tid === 'flags') { var allF = mk('flags', 40), phF = allF.filter(function (q) { return q.img && (pv === 'photo' ? !q.txt : !!q.txt); }); qs = allF.filter(function (q) { return !q.img; }).slice(0, 2).concat(phF.slice(0, 5)); }
      if (n === 4) this.players = this.presetPlayers();
      var g = { kind: 'quiz', mode: 'classic', n: n, tid: tid, audio: pv === 'audio', qs: qs, i: pv === 'reveal' ? 6 : 2, phase: pv === 'reveal' ? 'reveal' : 'q', sec: pv === 'audio' ? 15 : 10, frozenLeft: pv === 'audio' ? 9.4 : 6.2,
        scores: n === 4 ? [34, 18, 29, 12] : [34, 18], picks: [], times: [], last: [], log: [{ ok: true }, { ok: false }], rights: n === 4 ? [2, 1, 2, 0] : [2, 1], winner: -1 };
      if (pv === 'reveal') { g.scores = [124, 92]; g.picks = [qs[6].right, (qs[6].right + 1) % 4]; g.times = [1.8, 2.6]; g.last = [36, 0]; g.log = [{ ok: true }, { ok: true }, { ok: false }, { ok: true }, { ok: true }, { ok: true }, { ok: true }]; }
      else { g.picks[1] = qs[g.i].right; g.times[1] = 2.1; if (n === 4) { g.picks[2] = 0; } }
      if (n === 4) { this.source = 'cup'; g.hits = [2, 1, 2, 0]; }
      this.g = g; S.screen = 'game'; S.tip = false; this.emo = n === 4 ? { 2: { text: 'Too easy' } } : {};
      if (pv === 'vs') { this.vs = { step: 'vs' }; this.source = 'online'; }
      if (pv === 'coach') { g.i = 0; g.qs = qs.slice(0, 3); g.picks = []; g.times = []; g.scores = [0, 0]; g.rights = [0, 0]; g.log = []; g.sec = 15; g.frozenLeft = 12.4; this.tut2 = { said: 'x' }; this.source = 'tutorial'; }
      if (pv === 'bolt') { g.i = 3; g.phase = 'reveal'; g.picks = [qs[3].right, (qs[3].right + 1) % 4]; g.times = [1.2, 3.4]; g.last = [19, 0]; g.scores = [72, 34]; g.bolt = true; g.log = [{ ok: true }, { ok: true }, { ok: false }]; }
      return;
    }
    if (pv === 'floor') { var b = bankFor(CFG, 'europe'); this.players = [this.meProfile(), botProfile(0, 0, 'normal')]; this.source = 'cpu'; this.g = { kind: 'floor', mode: 'extreme', n: 2, tid: 'europe', bank: b, bi: 3, clocks: [17.4, 9.8], turn: 0, q: mk('europe', 3)[2], phase: 'q', log: [], rights: [6, 5], scores: [6, 5], winner: -1 }; S.screen = 'game'; return; }
    if (pv === 'result' || pv === 'share' || pv === 'levelup' || pv === 'report') {
      var qs2 = mk('movies', 7);
      this.g = { kind: 'quiz', mode: 'classic', n: 2, tid: 'movies', qs: qs2, i: 6, phase: 'over', picks: [], times: [], last: [], scores: [112, 87], rights: [6, 5], hits: [7, 5], winner: 0, sec: 10,
        log: qs2.map(function (q, i) { var ok = i !== 3, MP = [18, 16, 15, 0, 17, 14, 32]; return { id: q.id, q: q.q, a: q.a, mine: ok ? q.a : q.opts[(q.right + 1) % 4], ok: ok, t: 1.2 + i * 0.4, mp: MP[i], dbl: i === 6 }; }) };
      S.screen = 'game';
      this.newQs = 4; this.result = this.makeResult(this.computeRewards(true));
      if (pv === 'share') this.share = this.makeShare();
      if (pv === 'levelup') { var lvx = levelInfo(this.prof.xp).level; this.lvUp = { level: lvx, reward: 'Unlocked: ' + rewardLabel(LEVEL_REWARDS[lvx] || { coins: 100 }) }; }
      if (pv === 'report') S.report = { id: qs2[1].id, text: qs2[1].q, reason: 'wrong' };
      return;
    }
  }

  /* ---------- helpers ---------- */
  meProfile() { var P = this.prof; return { name: P.name || 'You', f: false, initial: (P.name || 'Y').charAt(0).toUpperCase(), av: AVS[P.look.bg] || AVS[1], look: P.look, kind: 'you', flag: FLAGS[P.cc] || FLAGS.XX, country: CC_NAME[P.cc] || '' }; }
  motionOn() { return !!this.state.motion && !this.osReduced; }
  later(fn, ms) {
    var self = this, gid = this.gid, id = setTimeout(function () {
      self.timers = self.timers.filter(function (x) { return x !== id; });
      if (gid === self.gid) fn();
    }, ms);
    this.timers.push(id);
    return id;
  }
  clearTimers() { if (this.clk) this.clkStop(0.05); if (this.fm) this.fmStop(0.3); this.timers.forEach(function (t) { clearTimeout(t); }); this.timers = []; this.aiTimer = null; this.ticking = false; this.tm = null; this.tKey = null; }
  bump(cb) { this.setState({ v: this.state.v + 1 }, cb); }
  el(id) { return document.getElementById(id); }
  rootEl() { return document.querySelector('.tw'); }
  pf(p) { return (this.players && this.players[p]) || (p === 0 ? this.meProfile() : botProfile(p - 1, p - 1)); }
  nm(p) { return p === 0 ? 'You' : this.pf(p).name; }
  makeCode() {
    var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 6; i++) { s += a[Math.floor(Math.random() * a.length)]; if (i === 2) s += '-'; }
    return s;
  }
  toast(t) { var self = this, k = ++this.toastK; if (this.state.screen !== 'game') this.sfx('toast'); this.toastText = t; this.bump(); setTimeout(function () { if (self.toastK === k) { self.toastText = ''; self.bump(); } }, 2600); }
  haptic(p) { if (!this.state.haptics) return; try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { } }
  toggleSound() { var self = this; this.setState({ sound: !this.state.sound }, function () { self.saveSettings(); if (self.state.sound) { self.audioUnlock(); self.sfx('on'); } }); }
  toggleMuteAll() { var S = this.state, self = this, any = S.sound || S.music;
    if (any) { this.sfx('off'); this.setState({ muteMem: { sound: !!S.sound, music: !!S.music }, sound: false, music: false }, function () { self.saveSettings(); self.syncMusic(true); }); }
    else { var m = S.muteMem && (S.muteMem.sound || S.muteMem.music) ? S.muteMem : { sound: true, music: true }; this.setState({ sound: m.sound, music: m.music, muteMem: null }, function () { self.saveSettings(); self.audioUnlock(); if (m.sound) self.sfx('on'); self.syncMusic(true); }); } }
  toggleMusic() { var self = this; this.setState({ music: !this.state.music }, function () { self.saveSettings(); self.audioUnlock(); self.sfx(self.state.music ? 'on' : 'off'); self.syncMusic(true); }); }
  toggleMotion() { var self = this; this.setState({ motion: !this.state.motion }, function () { self.saveSettings(); }); }
  toggleHaptics() { var self = this; this.setState({ haptics: !this.state.haptics }, function () { self.saveSettings(); self.haptic(30); }); }
  pickClassic() { var self = this; this.setState({ mode: 'classic' }, function () { self.saveSettings(); }); }
  pickExtreme() { var self = this; this.snd('twist'); var st = { mode: 'extreme' }; if (this.state.cpu && this.state.cpu.n > 2) st.cpu = Object.assign({}, this.state.cpu, { n: 2 }); if (this.state.room && this.state.room.size > 2) this.setRoom({ size: 2 }); this.setState(st, function () { self.saveSettings(); }); }
  goTab(t) { if (t !== this.state.tab) { this.sfx('tab'); if (t === 'ranks') this.load('board', 500); } this.refreshPeriods(); this.setState({ screen: 'hub', tab: t }); }
  goProfile() { this.goTab('profile'); }
  goQuests() { this.goTab('quests'); }
  goShop() { this.goTab('shop'); }

  snd(type, x) { var k = SND_MAP[type] || type; if (SFX_DEF[k]) this.sfx(k); }
  /* ---------- audio engine ---------- */
  audio() {
    if (this.au) return this.au;
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    var ctx = this.ac || new AC(); this.ac = ctx;
    var master = ctx.createGain(), sfxBus = ctx.createGain(), musBus = ctx.createGain(), duck = ctx.createGain();
    sfxBus.connect(master); musBus.connect(duck); duck.connect(master); master.connect(ctx.destination);
    sfxBus.gain.value = 1; duck.gain.value = 1; musBus.gain.value = 0;
    this.au = { ctx: ctx, master: master, sfx: sfxBus, mus: musBus, duck: duck, buf: {}, loading: {}, el: [], cur: -1, want: null, ctxName: null, trackIdx: {}, unlocked: false };
    return this.au;
  }
  audioUnlock() {
    var A = this.audio(); if (!A) return;
    if (A.ctx.state === 'suspended') { try { A.ctx.resume(); } catch (e) { } }
    if (A.unlocked) return; A.unlocked = true;
    var self = this; SFX_PRELOAD.forEach(function (k) { self.sfxLoad(k); });
    this.syncMusic(true);
  }
  sfxFiles(k) { var d = SFX_DEF[k]; if (!d) return []; return Array.isArray(d[0]) ? d[0] : [d[0]]; }
  sfxLoad(k) {
    var A = this.audio(); if (!A) return; var self = this;
    this.sfxFiles(k).forEach(function (f) {
      if (A.buf[f] || A.loading[f]) return; A.loading[f] = true;
      try { audBytes(f).then(function (ab) { return new Promise(function (res, rej) { A.ctx.decodeAudioData(ab, res, rej); }); }).then(function (b) { A.buf[f] = b; var w = A.wait && A.wait[f]; if (w) { delete A.wait[f]; if (Date.now() - w.t < 900) self.sfx(w.k, w.opt); } }).catch(function () { A.loading[f] = false; }); } catch (e) { A.loading[f] = false; }
    });
  }
  sfx(k, opt) {
    opt = opt || {}; if (!this.state.sound || this.preview) return; var A = this.audio(); if (!A) return;
    if (A.ctx.state === 'suspended') { try { A.ctx.resume(); } catch (e) { } }
    var d = SFX_DEF[k]; if (!d) return; var files = this.sfxFiles(k), f = files[Math.floor(Math.random() * files.length)], b = A.buf[f];
    if (!b) { A.wait = A.wait || {}; A.wait[f] = { k: k, opt: opt, t: Date.now() }; this.sfxLoad(k); return; }
    try {
      var src = A.ctx.createBufferSource(), g = A.ctx.createGain(); src.buffer = b;
      var jit = opt.rate || (files.length > 1 || k === 'tap' || k === 'deal' || k === 'coin' || k === 'select' ? 1 + (Math.random() - 0.5) * 0.06 : 1);
      src.playbackRate.value = jit; g.gain.value = (opt.vol == null ? 1 : opt.vol) * d[1];
      src.connect(g); g.connect(A.sfx); var t = A.ctx.currentTime + (opt.delay || 0); src.start(t);
      if (d[2]) this.duckFor(b.duration / jit + 0.2, 0.22, opt.delay || 0);
    } catch (e) { }
  }
  duckFor(sec, to, delay) {
    var A = this.au; if (!A) return; var t = A.ctx.currentTime + (delay || 0), gg = A.duck.gain;
    try { gg.cancelScheduledValues(t); gg.setTargetAtTime(to, t, 0.08); gg.setTargetAtTime(1, t + sec, 0.6); } catch (e) { }
  }
  musicVol() { return this.state.music && !this.preview ? 0.28 * (this.musLevel == null ? 1 : this.musLevel) : 0; }
  musicContext() {
    var S = this.state, g = this.g;
    if (this.preview || !S.music) return null;
    if (this.ad) return null;
    if (S.screen === 'game' && g) {
      if (this.result) return 'hub';
      if (g.audio) return null;
      if (g.kind === 'floor') return 'floor';
      if (this.tut2) return 'quiz';
      var opp = this.players && this.players[1];
      if ((this.source === 'cup' && this.cup && this.cup.stage === 'final') || (this.source === 'cpu' && this.botLevel === 'hard')) return 'hard';
      var strong = opp && opp.level && (opp.level - levelInfo(this.prof.xp).level >= 8);
      if (this.source === 'cup' || this.challengeGame || strong) return 'tense';
      return 'quiz';
    }
    if (S.screen === 'lobby' || S.screen === 'room') return 'lobby';
    if (S.screen === 'cup') return 'lobby';
    if (S.screen === 'hub' && (S.picker || S.challenge || (S.cpu && S.cpu.open))) return 'lobby';
    return 'hub';
  }
  syncMusic(force) {
    var A = this.au; if (!A || !A.unlocked) return;
    var want = this.musicContext(), self = this, vol = this.musicVol();
    var target = this.result ? vol * 0.55 : vol;
    try { A.mus.gain.setTargetAtTime(want ? target : 0, A.ctx.currentTime, want ? 0.4 : 0.25); } catch (e) { }
    if (want === 'floor') { if (A.ctxName !== 'floor') { A.ctxName = 'floor'; this.musFadeOut(); } if (!this.fm && this.g && this.g.kind === 'floor' && !this.result) this.fmStart(); return; }
    if (want === A.ctxName && !force) return;
    if (!want) { A.ctxName = null; this.musFadeOut(); return; }
    if (want === A.ctxName && force) return;
    A.ctxName = want; this.musPlayNext(want);
  }
  musFadeOut() {
    var A = this.au; if (!A || A.cur < 0) return; var el = A.el[A.cur]; if (!el) return; var gn = el.gain;
    try { gn.gain.setTargetAtTime(0, A.ctx.currentTime, 0.25); } catch (e) { }
    setTimeout(function () { try { el.audio.pause(); } catch (e) { } }, 1400); A.cur = -1;
  }
  musPlayNext(name) {
    var A = this.au; if (!A) return; var list = MUSIC_DEF[name]; if (!list) return; var self = this;
    var idx = A.trackIdx[name]; idx = idx == null ? Math.floor(Math.random() * list.length) : (idx + 1) % list.length; A.trackIdx[name] = idx;
    var old = A.cur >= 0 ? A.el[A.cur] : null, slot = A.cur === 0 ? 1 : 0;
    if (!A.el[slot]) {
      var au = new Audio(); au.preload = 'auto'; au.crossOrigin = 'anonymous';
      var node = null, gn = A.ctx.createGain(); try { node = A.ctx.createMediaElementSource(au); node.connect(gn); } catch (e) { }
      gn.connect(A.mus); A.el[slot] = { audio: au, gain: gn };
      au.addEventListener('ended', function () { if (A.el[A.cur] && A.el[A.cur].audio === au && A.ctxName) self.musPlayNext(A.ctxName); });
    }
    var E = A.el[slot]; E.audio.src = audUrl(list[idx]); E.audio.currentTime = 0;
    try { E.gain.gain.cancelScheduledValues(A.ctx.currentTime); E.gain.gain.setValueAtTime(0.0001, A.ctx.currentTime); E.gain.gain.setTargetAtTime(1, A.ctx.currentTime + 0.05, 0.35); } catch (e) { }
    var p = E.audio.play(); if (p && p.catch) p.catch(function () { });
    if (old) { try { old.gain.gain.setTargetAtTime(0, A.ctx.currentTime, 0.3); } catch (e) { } setTimeout(function () { if (A.el[A.cur] !== old) { try { old.audio.pause(); } catch (e) { } } }, 1800); }
    A.cur = slot;
  }

  /* ---------- animation helpers ---------- */
  flip(el, from, opt) {
    opt = opt || {};
    if (!el || !from || !this.motionOn() || !el.animate) return;
    var to = el.getBoundingClientRect();
    if (!to.width || !from.width) return;
    var dx = (from.left + from.width / 2) - (to.left + to.width / 2);
    var dy = (from.top + from.height / 2) - (to.top + to.height / 2);
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && !opt.force) return;
    var s = from.width / to.width;
    el.animate([
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ') rotate(' + (opt.rot || 0) + 'deg)', opacity: opt.fadeIn ? 0 : 1 },
      { transform: 'none', opacity: 1 }
    ], { duration: opt.dur || 360, delay: opt.delay || 0, easing: opt.ease || 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
  }
  flyGhost(from, to, delay, dur) {
    if (!this.motionOn() || !from || !to) return;
    var gs = document.querySelectorAll('.tw .ghost'), root = this.rootEl();
    if (!gs.length || !root) return;
    var el = gs[this.gi++ % gs.length];
    if (!el.animate) return;
    var rr = root.getBoundingClientRect(), w = from.width, h = w * 1.42;
    el.style.setProperty('--cw', w + 'px');
    var ax = from.left - rr.left, ay = from.top - rr.top;
    var sc = Math.max(0.28, Math.min(1, to.width / w));
    var bx = to.left - rr.left + to.width / 2 - (w * sc) / 2, by = to.top - rr.top + to.height / 2 - (h * sc) / 2;
    var mx = (ax + bx) / 2, my = Math.min(ay, by) - 30;
    el.animate([
      { transform: 'translate(' + ax + 'px,' + ay + 'px) scale(1) rotate(0deg)', opacity: 0 },
      { transform: 'translate(' + ax + 'px,' + (ay - 6) + 'px) scale(1) rotate(-4deg)', opacity: 1, offset: 0.12 },
      { transform: 'translate(' + mx + 'px,' + my + 'px) scale(' + ((1 + sc) / 2) + ') rotate(8deg)', opacity: 1, offset: 0.55 },
      { transform: 'translate(' + bx + 'px,' + by + 'px) scale(' + sc + ') rotate(0deg)', opacity: 1, offset: 0.9 },
      { transform: 'translate(' + bx + 'px,' + by + 'px) scale(' + (sc * 0.9) + ') rotate(0deg)', opacity: 0 }
    ], { duration: dur || 420, delay: delay || 0, easing: 'cubic-bezier(.3,.7,.25,1)', fill: 'none' });
  }
  snapHand() { var m = {}; document.querySelectorAll('.tw .hc').forEach(function (b) { m[b.getAttribute('data-cid')] = b.getBoundingClientRect(); }); return m; }
  flipHand(snap, baseDelay, stagger) {
    if (!snap || !this.motionOn()) return;
    var deck = this.el('tw-deck'), self = this, dr = deck ? deck.getBoundingClientRect() : null, i = 0;
    document.querySelectorAll('.tw .hc').forEach(function (b) {
      var id = b.getAttribute('data-cid');
      if (snap[id]) self.flip(b, snap[id], { dur: 300 });
      else self.flip(b, dr, { dur: 440, delay: (baseDelay || 0) + (i++) * (stagger || 0), fadeIn: true, rot: -10, force: true });
    });
  }
  seatAv(p) { var s = this.el('tw-seat-' + p); return s ? s.querySelector('.av') : null; }
  ghostsTo(p, k, delay) {
    var deck = this.el('tw-deck'), av = this.seatAv(p);
    if (!deck || !av) return;
    var dr = deck.getBoundingClientRect(), ar = av.getBoundingClientRect();
    for (var i = 0; i < k; i++) this.flyGhost(dr, ar, (delay || 0) + i * 90, 420);
  }
  shake(el, big) {
    if (!el || !this.motionOn() || !el.animate) return;
    var a = big ? 10 : 7;
    el.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(-' + a + 'px,2px) rotate(-1deg)' }, { transform: 'translate(' + a + 'px,-2px) rotate(1deg)' }, { transform: 'translate(-' + (a / 2) + 'px,1px)' }, { transform: 'translate(' + (a / 2) + 'px,0)' }, { transform: 'none' }], { duration: big ? 520 : 320 });
  }
  pulseColor() {
    this.snd('color');
    if (!this.motionOn()) return;
    var chip = this.el('tw-chip'), rip = this.el('tw-ripple');
    if (chip && chip.animate) chip.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (rip && rip.animate) rip.animate([{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 0.95 }, { transform: 'translate(-50%,-50%) scale(2.1)', opacity: 0 }], { duration: 700, easing: 'ease-out' });
  }
  twistRing(dir) {
    var el = this.el('tw-ring');
    if (!el || !this.motionOn() || !el.animate) return;
    var a = dir < 0 ? -1 : 1;
    el.animate([{ transform: 'translate(-50%,-50%) rotate(0deg) scale(1)' }, { transform: 'translate(-50%,-50%) rotate(' + (a * 560) + 'deg) scale(1.2)', offset: 0.62 }, { transform: 'translate(-50%,-50%) rotate(' + (a * 720) + 'deg) scale(1)' }], { duration: 900, easing: 'cubic-bezier(.55,0,.2,1)' });
  }
  flash(t) { var self = this, k = ++this.noteK; this.note = t; this.bump(); this.later(function () { if (self.noteK === k) { self.note = ''; self.bump(); } }, 2400); }
  revealPlayable() {
    var sc = this.el('tw-hand-scroll');
    if (!sc || sc.scrollWidth <= sc.clientWidth + 2) return;
    var oks = document.querySelectorAll('.tw .hand.my .hc.ok');
    if (!oks.length) return;
    var sr = sc.getBoundingClientRect();
    for (var i = 0; i < oks.length; i++) { var r = oks[i].getBoundingClientRect(); if (r.left >= sr.left + 4 && r.right <= sr.right - 4) return; }
    var br = oks[0].getBoundingClientRect();
    var target = Math.max(0, sc.scrollLeft + (br.left - sr.left) - (sr.width - br.width) / 2);
    try { sc.scrollTo({ left: target, behavior: this.motionOn() ? 'smooth' : 'auto' }); } catch (e) { sc.scrollLeft = target; }
  }
  measureHand() {
    var sc = this.el('tw-hand-scroll');
    if (!sc) return;
    var sr = sc.getBoundingClientRect(), l = 0, r = 0;
    document.querySelectorAll('.tw .hc').forEach(function (b) { var x = b.getBoundingClientRect(); if (x.left < sr.left - 6) l++; else if (x.left > sr.right - 14) r++; });
    if (l !== this.moreL || r !== this.moreR) { this.moreL = l; this.moreR = r; this.bump(); }
  }
  onHandScroll() { this.measureHand(); }

  /* ---------- banners & emotes ---------- */
  pushBanner(b) { this.queue.push(b); if (this.queue.length > 3) this.queue.shift(); if (!this.banner) this.nextBanner(); }
  nextBanner() {
    var self = this, b = this.queue.shift();
    if (!b) { this.banner = null; this.bump(); return; }
    this.banner = b; this.bannerK++; this.bump();
    this.later(function () { self.nextBanner(); }, this.motionOn() ? 950 : 1100);
  }
  showEmote(p, text) {
    var self = this, k = (this.emoK = (this.emoK || 0) + 1);
    this.emo[p] = { text: text, k: k };
    if (p !== 0) this.snd('emote');
    this.bump();
    this.later(function () { if (self.emo[p] && self.emo[p].k === k) { delete self.emo[p]; self.bump(); } }, 2300);
  }
  botEmote(p, texts, prob) {
    if (!this.g || p === 0 || Math.random() > prob) return;
    var self = this, t = texts[Math.floor(Math.random() * texts.length)];
    this.later(function () { self.showEmote(p, t); }, 350 + Math.random() * 700);
  }
  toggleEmotes() { this.setState({ emoteOpen: !this.state.emoteOpen }); }
  sendEmote(t) {
    var n = this.now();
    if (n - this.lastEmote < 2500) { this.setState({ emoteOpen: false }); return; }
    this.lastEmote = n;
    this.setState({ emoteOpen: false });
    this.showEmote(0, t); this.sfx('esend');
    if (this.g && Math.random() < 0.4) { var p = 1 + Math.floor(Math.random() * (this.g.n - 1)); this.botEmote(p, ['Haha', 'GG', 'Oops', 'Revenge!'], 1); }
  }

  /* ---------- ticker: turn timer ---------- */
  startTicker() { if (this.ticking || this.frozen) return; this.ticking = true; var self = this; this.later(function () { self.tick(); }, 200); }
  tick() {
    this.ticking = false;
    var S = this.state;
    if (S.screen !== 'game' || !this.g) return;
    var now = this.now(), paused = S.rules || S.exit;
    if (this.tm) {
      if (paused || this.lock) this.tm.deadline += 200;
      else {
        var left = this.tm.deadline - now, secs = Math.ceil(left / 1000);
        if (secs !== this.lastBeep && secs <= 2 && secs > 0) { this.lastBeep = secs; this.snd('tick'); }
        if (left <= 0) { this.tm = null; this.onTimeout(); }
      }
    }
    if (this.tm) { this.bump(); this.startTicker(); }
  }
  onTimeout() {
    var g = this.g, S = this.state;
    if (!g || g.winner >= 0 || g.turn !== 0 || this.result) return;
    this.pushBanner({ t: 'Time!', s: 'Your turn ended automatically.', k: 'time' });
    if (S.picking) { var rest = g.players[0].hand.filter(function (c) { return S.picking.ids.indexOf(c.id) < 0; }); this.humanPlay(S.picking.ids, TW.bestColor(rest)); return; }
    if (S.multi) { this.playIds([S.multi.ids[0]]); return; }
    if (g.pending) { this.keepPending(); return; }
    g.armed[0] = -1;
    this.drawCard(true);
  }

  /* ---------- lobby (simulated matchmaking) ---------- */
  openLobby(chaos, tid) {
    this.clearTimers(); this.gid++; this.topicPick = tid || null;
    this.frozen = false; this.snd('deal');
    this.chaos = chaos === true; this.shuffleBots();
    var pool = shuffled(WORLD), used = {}, picks = [], lvl = levelInfo(this.prof.xp).level;
    for (var i = 0; i < pool.length && picks.length < 1; i++) { if (!used[pool[i].cc]) { used[pool[i].cc] = 1; picks.push(pool[i]); } }
    var k = 1, times = [];
    for (var j = 0; j < k; j++) times.push(1500 + Math.random() * 4500);
    times.sort(function (a, b) { return a - b; });
    this.lobby = { t0: this.now(), limit: 15000, slots: [null], done: false, full: false, withBots: false, scan: 0, lvl: lvl,
      plan: times.map(function (t, i) { return { at: t, w: picks[i], joined: false }; }) };
    var self = this;
    this.setState({ screen: 'lobby', v: this.state.v + 1 }, function () { self.later(function () { self.lobbyTick(); }, 200); self.showAd('pre'); });
  }
  lobbyTick() {
    var L = this.lobby, self = this;
    if (!L || this.state.screen !== 'lobby' || L.done) return;
    var el = this.now() - L.t0;
    L.plan.forEach(function (pl) {
      if (!pl.joined && el >= pl.at) {
        var idx = L.slots.indexOf(null);
        if (idx >= 0) { L.slots[idx] = worldProfile(pl.w, idx, L.lvl); pl.joined = true; self.snd('join'); }
      }
    });
    L.scan = Math.floor(el / 420) % SCAN.length;
    var pk = Math.floor(el / 1600); if (pk !== L.ping && !this.ad) { L.ping = pk; this.sfx('ping', { vol: 0.8 }); }
    if (L.slots.indexOf(null) < 0) { this.lobbyFull(); return; }
    if (el >= L.limit) { this.fillBots(); return; }
    this.bump();
    this.later(function () { self.lobbyTick(); }, 200);
  }
  fillBots() {
    var L = this.lobby, b = 0, lv = this.league().lvl;
    if (!L || L.done) return;
    var wp = shuffled(WORLD); L.slots = L.slots.map(function (s, i) { if (s) return s; L.withBots = true; return worldProfile(wp[b++ % wp.length], i, L.lvl); });
    this.lobbyFull();
  }
  lobbyFull() {
    var L = this.lobby, self = this;
    L.done = true; L.full = true;
    this.sfx('join'); this.haptic([30, 40, 30]); this.bump();
    var go = function () { self.later(function () { var tp = self.topicPick; self.startGame(2, 'online', [self.meProfile()].concat(L.slots)); self.topicPick = tp; }, self.motionOn() ? 1900 : 900); };
    if (this.ad) this.adQueued = go; else go();
  }
  startNowBots() { this.fillBots(); }
  shuffleBots() { BOT_SHIFT = Math.floor(Math.random() * PERSONAS.length); }
  cancelLobby() { this.lobby = null; this.ad = null; this.adQueued = null; this.goHome(); }

  /* ---------- game flow ---------- */
  startGame(n, source, profiles, mode) {
    this.clearTimers(); this.gid++; this.stopTune();
    this.queue = []; this.banner = null; this.result = null; this.frozen = false; this.lvUp = null; this.share = null; this.rematch = null;
    this.source = source || 'cpu'; this.tut = null; if (this.source !== 'tutorial') this.tut2 = null; this.challengeGame = false; this.vs = null;
    if (this.source === 'online' || this.source === 'cup') this.botLevel = this.league().lvl;
    if (!profiles) { profiles = [this.meProfile()]; for (var i = 1; i < n; i++) profiles.push(botProfile(i - 1, i - 1, this.botLevel)); }
    profiles[0] = this.meProfile(); n = profiles.length;
    this.players = profiles;
    var md = mode || (this.chaos ? 'classic' : this.state.mode); if (n !== 2) md = 'classic';
    var tid = this.topicPick || this.randomTopic(md === 'extreme'); this.topicPick = null;
    var t = topicById(tid); if (t.audio) md = 'classic'; this.prof.lastT = tid; if (source === 'online' || source === 'cpu') this.prof.lastMode = md;
    if (source === 'online' || source === 'cup') { var P0 = this.prof, tnow = this.now(); profiles.forEach(function (pr) { if (pr.kind !== 'human') return; P0.recent = (P0.recent || []).filter(function (r) { return r.name !== pr.name; }); P0.recent.unshift({ name: pr.name, cc: (WORLD.filter(function (w) { return w.user === pr.name; })[0] || {}).cc || 'XX', at: tnow }); }); P0.recent = P0.recent.slice(0, 50); this.save(); }
    var self = this, nowT = this.now(), oppsS = profiles.slice(1).map(function (pr) { return { name: pr.name || pr.user || 'bot', level: pr.level || 3 }; }), full = bankFor(CFG, tid), bank;
    if (md === 'extreme') bank = floorOrder(full, this.prof.seen, oppsS, nowT);
    else bank = pickPack(full, Math.min(this.source === 'tutorial' ? 3 : CFG.rules.rounds, full.length), this.prof.seen, oppsS, nowT);
    if (this.packIds && source === 'challenge') { var byId = {}; bankFor(CFG, tid).forEach(function (q) { byId[q.id] = q; }); bank = this.packIds.map(function (id) { return byId[id]; }).filter(Boolean); this.packIds = null; }
    if (source !== 'challenge') this.asyncCh = null;
    var sec = this.chaos ? CFG.events.chaosTimer : this.source === 'tutorial' ? 15 : CFG.rules.qSec;
    if (md === 'extreme') {
      this.g = { kind: 'floor', mode: 'extreme', n: 2, tid: tid, bank: bank, bi: 0, clocks: [CFG.rules.floorSec, CFG.rules.floorSec], turn: (this.floorStart = this.floorStart == null ? (Math.random() < 0.5 ? 0 : 1) : 1 - this.floorStart), q: null, phase: 'q', log: [], lastT: Date.now(), flash: null, rights: [0, 0], winner: -1, scores: [0, 0] };
      this.setState({ screen: 'game', exit: false, rules: false, emoteOpen: false, v: this.state.v + 1 });
      this.g.phase = 'vs'; this.syncMusic(true); this.fmStart(); this.vsIntro(function () { var g2 = self.g; if (!g2) return; g2.phase = 'q'; g2.lastT = Date.now(); self.floorNext(); self.floorLoop(); });
    } else {
      var rounds = Math.min(this.source === 'tutorial' ? 3 : CFG.rules.rounds, bank.length);
      this.g = { kind: 'quiz', mode: 'classic', n: n, tid: tid, audio: !!t.audio, qs: bank.slice(0, rounds).map(function (q) { return self.makeQ(q); }), i: 0, baseSec: null, hits: profiles.map(function () { return 0; }), absent: this.asyncCh && !this.asyncCh.them ? [false, true] : null, pending: !!(this.asyncCh && !this.asyncCh.them), phase: 'intro', log: [], sec: t.audio ? CFG.rules.audioSec : sec,
        scores: profiles.map(function () { return 0; }), picks: [], times: [], last: [], winner: -1, rights: profiles.map(function () { return 0; }) };
      this.setState({ screen: 'game', exit: false, rules: false, emoteOpen: false, v: this.state.v + 1 });
      this.vsIntro(function () { self.nextQ(true); });
    }
  }
  vsIntro(cb) {
    var self = this, gid = this.gid; if (this.preview) { cb(); return; }
    var at = function (ms, f) { self.later(function () { if (self.gid !== gid) return; f(); }, ms); };
    var quick = this.source === 'tutorial';
    this.vs = { step: 'vs' }; this.sfx('whoosh'); this.sfx('found', { delay: 0.12 }); at(380, function () { self.sfx('vszap'); }); this.bump();
    var t0 = quick ? 1500 : 1900;
    at(t0, function () { self.vs = { step: 'n', n: 3 }; self.sfx('count'); self.bump(); });
    at(t0 + 650, function () { self.vs = { step: 'n', n: 2 }; self.sfx('count'); self.bump(); });
    at(t0 + 1300, function () { self.vs = { step: 'n', n: 1 }; self.sfx('count', { rate: 1.12 }); self.bump(); });
    at(t0 + 1950, function () { self.vs = { step: 'go' }; self.sfx('go'); self.haptic(30); self.bump(); });
    at(t0 + 2450, function () { self.vs = null; self.bump(); cb(); });
  }
  randomTopic(noAudio) {
    var P = this.prof, live = this.liveTopics().filter(function (t) { return !t.audio || !noAudio; }), favs = (P.favs || []).filter(function (id) { return live.some(function (t) { return t.id === id; }); });
    var pool = favs.length ? favs : live.map(function (t) { return t.id; });
    return pool[Math.floor(Math.random() * pool.length)];
  }
  liveTopics() { var need = CFG.rules.rounds || 7; return TOPICS.filter(function (t) { return !CFG.topics.off[t.id] && bankFor(CFG, t.id).length >= need; }); }
  topicOfDay() { if (CFG.topics.ofDay) return CFG.topics.ofDay; var on = this.liveTopics(); return on.length ? on[dayNum(this.now()) % on.length].id : TOPICS[0].id; }
  makeQ(raw) { var opts = shuffled([raw.a].concat(raw.w)); if (raw.img) this.preImg(raw.img); return { id: raw.id, q: (raw.qt === 'photo' || !raw.q) && raw.img ? 'Photo question' + (raw.alt ? ': ' + raw.alt : '') : raw.q, txt: raw.qt === 'photo' ? '' : raw.q, img: raw.img || '', qt: raw.qt || 'text', alt: raw.alt || '', a: raw.a, opts: opts, right: opts.indexOf(raw.a), d: raw.d || 2, tune: raw.tune }; }
  preImg(url) { this.imgs = this.imgs || {}; if (!url || this.imgs[url]) return this.imgs[url]; var im = new Image(); im.decoding = 'async'; im.src = url; this.imgs[url] = im; return im; }
  botQ(p) { var pr = this.pf(p), q = (pr.persona && pr.persona.q) || { skill: 0.65, speed: 4 }, lv = pr.lvl || this.botLevel || 'normal'; var sk = q.skill + (lv === 'easy' ? -0.15 : lv === 'hard' ? 0.1 : 0) + (CFG.bots.skillAdj || 0) / 100, sp = q.speed + (lv === 'easy' ? 1.2 : lv === 'hard' ? -0.8 : 0);
    if (pr.kind === 'human') { var r = TW.rng(hashStr(pr.name) % 9999 + 1); sk = 0.5 + r() * 0.32; sp = 2.6 + r() * 3; }
    if (this.source === 'tutorial') { sk = 0.45; sp = Math.max(sp, 6); }
    return { skill: Math.max(0.15, Math.min(0.96, sk)), speed: Math.max(1.2, sp) }; }
  nextQ(first) {
    var g = this.g, self = this; if (!g) return;
    g.phase = 'intro'; g.picks = []; g.times = []; g.last = []; g.lastTick = -1; g.bolt = false; this.bump();
    var lastQ = g.i === g.qs.length - 1 && CFG.rules.lastDouble; this.sfx(lastQ ? 'finalq' : first ? 'qin' : 'swap');
    if (g.baseSec == null) g.baseSec = g.sec;
    var nxQ = g.qs[g.i + 1]; if (nxQ && nxQ.img) this.preImg(nxQ.img);
    this.later(function () {
      var Q = g.qs[g.i], im = Q.img ? self.preImg(Q.img) : null;
      g.sec = g.baseSec + (Q.img ? (CFG.rules.photoSec || 0) : 0);
      if (im && !im.complete && !g.waitImg) { g.waitImg = true; g.imgLoading = true; self.bump(); var fin = function () { if (!g.waitImg) return; g.waitImg = false; g.imgLoading = false; start(); }; im.addEventListener('load', fin); im.addEventListener('error', fin); setTimeout(fin, 4000); return; }
      start();
    }, lastQ ? 2100 : first ? 850 : 1100);
    function start() {
      var Q = g.qs[g.i]; if (!self.g || self.g !== g) return; g.waitImg = false;
      g.phase = 'q'; g.t0 = Date.now(); self.bump(); if (Q.img) self.sfx('photo');
      [0, 1, 2, 3].forEach(function (k) { self.later(function () { self.snd('deal'); }, k * 70); });
      if (g.audio) self.playTune(Q.tune);
      for (var p = 1; p < g.n; p++) (function (p) {
        if (self.asyncCh) { if (g.absent && g.absent[p]) return; var gh = self.asyncCh.them && self.asyncCh.them.run && self.asyncCh.them.run[g.i]; if (!gh) return; var gp = gh.ok ? Q.right : (Q.right + 1) % 4; if (gh.t < g.sec) self.later(function () { if (g.phase !== 'q') return; g.picks[p] = gp; g.times[p] = gh.t; self.sfx('opp'); self.bump(); self.maybeReveal(); }, gh.t * 1000); return; }
        var b = self.botQ(p), sk = b.skill - (Q.d - 2) * 0.08, tA = Math.max(0.8, b.speed + (Math.random() + Math.random() - 1) * 1.6 + (g.audio ? 2 : 0));
        var pick = Math.random() < sk ? Q.right : [0, 1, 2, 3].filter(function (x) { return x !== Q.right; })[Math.floor(Math.random() * 3)];
        if (tA < g.sec) self.later(function () { if (g.phase !== 'q') return; g.picks[p] = pick; g.times[p] = tA; self.sfx('opp'); self.bump(); self.maybeReveal(); }, tA * 1000);
      })(p);
      self.tickLoop();
    }
  }
  tickLoop() { var g = this.g, self = this; if (!g || g.phase !== 'q') return; var left = g.sec - (Date.now() - g.t0) / 1000; if (left <= 0) { this.reveal(); return; } var sl = Math.ceil(left); if (sl <= 3 && g.lastTick !== sl && g.picks[0] == null) { g.lastTick = sl; this.sfx('urgent', { rate: 1 + (3 - sl) * 0.06 }); this.haptic(8); } this.bump(); this.later(function () { self.tickLoop(); }, 100); }
  answer0() { this.answer(0); } answer1() { this.answer(1); } answer2() { this.answer(2); } answer3() { this.answer(3); }
  answer(k) {
    var g = this.g; if (!g || this.result) return;
    if (g.kind === 'floor') { this.floorAnswer(k); return; }
    if (g.phase !== 'q' || g.picks[0] != null) return;
    g.picks[0] = k; g.times[0] = (Date.now() - g.t0) / 1000; this.sfx('lock'); this.haptic(15); this.bump(); this.maybeReveal();
  }
  maybeReveal() { var g = this.g; for (var p = 0; p < g.n; p++) if (g.picks[p] == null && !(g.absent && g.absent[p])) return; this.reveal(); }
  qPts(t, sec) { var R0 = CFG.rules; return Math.round(R0.minPts + (R0.maxPts - R0.minPts) * Math.max(0, 1 - t / sec)); }
  reveal() {
    var g = this.g, self = this; if (!g || g.phase !== 'q') return;
    g.phase = 'reveal'; this.stopTune();
    var Q = g.qs[g.i], mult = g.i === g.qs.length - 1 && CFG.rules.lastDouble ? 2 : 1;
    if (!g.hits) g.hits = g.scores.map(function () { return 0; }); g.lastHit = [];
    for (var p = 0; p < g.n; p++) { var ok = g.picks[p] === Q.right, pts = ok ? this.qPts(g.times[p], g.sec) * mult : 0; g.scores[p] += pts; g.last[p] = pts; if (ok) { g.rights[p]++; g.hits[p] += mult; } g.lastHit[p] = ok ? mult : 0; }
    g.log.push({ id: Q.id, q: Q.q, a: Q.a, mine: g.picks[0] != null ? Q.opts[g.picks[0]] : null, ok: g.picks[0] === Q.right, t: g.times[0], mp: g.last[0], dbl: mult > 1 });
    var okMe = g.picks[0] === Q.right; g.bolt = okMe && g.times[0] < (g.audio ? 3 : 2);
    this.sfx(okMe ? (g.bolt ? 'fast' : 'correct') : g.picks[0] == null ? 'timeup' : 'wrong'); if (okMe) this.later(function () { self.sfx('land'); }, 420);
    if (okMe) { var stk = 0; for (var li = g.log.length - 1; li >= 0 && g.log[li].ok; li--) stk++; if (stk >= 2) this.later(function () { self.sfx('combo', { rate: Math.min(1.5, 1 + (stk - 2) * 0.09) }); }, 650); }
    this.haptic(okMe ? (g.bolt ? [20, 40, 60] : 20) : [40, 30, 40]);
    this.bump();
    this.later(function () { g.i++; if (g.i >= g.qs.length) self.quizOver(); else self.nextQ(); }, CFG.rules.revealMs + (this.tut2 ? 1600 : 0));
  }
  quizOver() {
    var g = this.g, best = 0, H = g.hits || g.rights;
    for (var p = 1; p < g.n; p++) { if (H[p] > H[best] || (H[p] === H[best] && g.scores[p] > g.scores[best])) best = p; }
    var tied = H.filter(function (x, i) { return x === H[best] && g.scores[i] === g.scores[best]; }).length > 1;
    g.tieBreak = !tied && H.filter(function (x) { return x === H[best]; }).length > 1;
    g.draw = tied; g.winner = best; g.phase = 'over'; this.finishGame();
  }
  markSeen(g) { var P = this.prof, t = this.now(); P.seen = P.seen || {}; (g.log || []).forEach(function (l) { if (l.id) P.seen[l.id] = t; }); var ks = Object.keys(P.seen); if (ks.length > 4000) { ks.sort(function (a, b) { return P.seen[a] - P.seen[b]; }).slice(0, ks.length - 4000).forEach(function (k) { delete P.seen[k]; }); } }
  finishGame() { var self = this, g = this.g; this.markSeen(g); this.stopTune(); var win = g.winner === 0 && !g.draw, flaw = g.kind === 'quiz' && g.log.length && g.log.every(function (l) { return l.ok; }); this.later(function () { self.sfx(g.draw ? 'draw' : win ? (flaw ? 'perfect' : 'win') : 'lose'); }, g.kind === 'floor' ? 1000 : 200); this.later(function () { self.showResult(); }, g.kind === 'floor' ? 1300 : 600); }
  /* floor duel (chess clock) */
  floorNext() { var g = this.g; if (g.bi >= g.bank.length) { g.bank = shuffled(g.bank).sort(function (a, b) { return (a.d || 2) - (b.d || 2); }); g.bi = 0; } g.q = this.makeQ(g.bank[g.bi++]); if (g.bank[g.bi] && g.bank[g.bi].img) this.preImg(g.bank[g.bi].img); if (g.q.img) this.sfx('photo'); g.picked = null; this.bump(); [0, 1, 2, 3].forEach(function (k) { this.later(function () { this.snd('deal'); }.bind(this), k * 60); }, this); if (g.turn === 1) this.floorBot(); }
  floorBot() {
    var g = this.g, self = this, Q = g.q, b = this.botQ(1), sk = b.skill - (Q.d - 2) * 0.08, t = Math.max(0.9, b.speed * 0.7 + (Math.random() + Math.random() - 1) * 1.2), qid = Q.id;
    this.later(function () { if (!self.g || g.phase !== 'q' || g.turn !== 1 || g.q.id !== qid) return; var ok = Math.random() < sk; g.picked = ok ? Q.right : (Q.right + 1 + Math.floor(Math.random() * 3)) % 4; self.floorResolve(1, ok); }, t * 1000);
  }
  floorAnswer(k) { var g = this.g; if (g.phase !== 'q' || g.turn !== 0 || g.picked != null) return; g.picked = k; this.floorResolve(0, k === g.q.right); }
  floorResolve(who, ok) {
    var g = this.g, self = this; g.flash = { who: who, ok: ok, at: Date.now(), dur: ok ? 650 : 900 }; if (who === 0) g.log.push({ id: g.q.id, q: g.q.q, a: g.q.a, mine: g.q.opts[g.picked], ok: ok, t: 9 });
    if (ok) { g.rights[who]++; g.scores[who]++; }
    this.sfx(ok ? 'correct' : 'wrong'); if (!ok) this.later(function () { self.sfx('penalty'); }, 240); this.haptic(ok ? 20 : [40, 30, 40]); g.phase = 'flash'; this.bump();
    this.later(function () {
      if (!self.g || g.phase === 'over') return;
      g.flash = null; g.phase = 'q';
      if (ok) { g.turn = 1 - g.turn; self.sfx('swap'); } else { g.clocks[who] = Math.max(0, g.clocks[who] - CFG.rules.floorPenalty); }
      g.lastT = Date.now();
      if (g.clocks[who] <= 0) { self.floorOver(who); return; }
      self.floorNext();
    }, ok ? 650 : 900);
  }
  floorPass() { var g = this.g; if (!g || g.kind !== 'floor' || g.phase !== 'q' || g.turn !== 0) return; g.log.push({ id: g.q.id, q: g.q.q, a: g.q.a, mine: 'Passed', ok: false, pass: true }); g.clocks[0] = Math.max(0, g.clocks[0] - CFG.rules.floorPenalty); this.sfx('pass'); this.sfx('penalty', { delay: 0.14 }); if (g.clocks[0] <= 0) { this.floorOver(0); return; } this.floorNext(); }
  floorLoop() {
    var g = this.g, self = this; if (!g || g.kind !== 'floor' || g.phase === 'over' || this.result) return;
    if (this.state.exit) { g.lastT = Date.now(); if (this.clk) this.clkStop(); this.fmTick(); this.later(function () { self.floorLoop(); }, 150); return; }
    var now = Date.now(), dt = (now - g.lastT) / 1000; g.lastT = now;
    if (g.phase === 'q') { g.clocks[g.turn] = Math.max(0, g.clocks[g.turn] - dt); if (g.clocks[g.turn] <= 0) { this.floorOver(g.turn); return; } var c = g.clocks[g.turn]; if (Math.floor(c) !== Math.floor(c + dt) && c < 5 && g.turn === 0) this.haptic(10); }
    this.fmTick();
    var wantClk = g.phase === 'q' && !this.state.exit && this.state.sound && !this.preview;
    if (wantClk && (!this.clk || this.clk.who !== g.turn)) this.clkStart(g.turn, g.clocks[g.turn]); else if (!wantClk && this.clk) this.clkStop();
    this.bump(); this.later(function () { self.floorLoop(); }, 100);
  }
  fmStart() {
    var A = this.audio(), g = this.g; if (!A || this.preview || !this.state.music || !g || g.kind !== 'floor' || g.phase === 'over' || this.result) return;
    this.sfxLoad('floorstrong');
    if (!this.fmEl) { var au = new Audio(); au.preload = 'auto'; au.crossOrigin = 'anonymous'; var gn = A.ctx.createGain(); try { A.ctx.createMediaElementSource(au).connect(gn); } catch (e) { } gn.connect(A.mus); this.fmEl = { audio: au, gain: gn }; }
    var E = this.fmEl, t = A.ctx.currentTime; this.fm = { strong: null };
    try { E.audio.src = audUrl('bb_mus_hard'); E.audio.currentTime = 0; E.gain.gain.cancelScheduledValues(t); E.gain.gain.setValueAtTime(0.0001, t); E.gain.gain.linearRampToValueAtTime(1, t + 0.8); var pr = E.audio.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (e) { }
  }
  fmLight(on, fade) { var E = this.fmEl, A = this.au; if (!E || !A) return; var t = A.ctx.currentTime; try { E.gain.gain.cancelScheduledValues(t); E.gain.gain.setValueAtTime(E.gain.gain.value, t); E.gain.gain.linearRampToValueAtTime(on ? 1 : 0.0001, t + fade); } catch (e) { } }
  fmStrongIn(pos, fade) {
    var A = this.au, fm = this.fm, b = A && A.buf.bb_mus_hard_strong; if (!fm || !b) { this.sfxLoad('floorstrong'); return false; }
    this.fmStrongOut(fade); var t = A.ctx.currentTime + 0.02, src = A.ctx.createBufferSource(), gn = A.ctx.createGain(); src.buffer = b;
    gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(1, t + fade); src.connect(gn); gn.connect(A.mus); src.start(t, Math.max(0, pos - FM.strongAt));
    fm.strong = { src: src, gain: gn, ctxT0: t, pos0: pos }; this.fmLight(false, fade); return true;
  }
  fmStrongOut(fade) { var A = this.au, fm = this.fm; if (!fm || !fm.strong || !A) return; var s = fm.strong, t = A.ctx.currentTime; fm.strong = null;
    try { s.gain.gain.cancelScheduledValues(t); s.gain.gain.setValueAtTime(s.gain.gain.value, t); s.gain.gain.linearRampToValueAtTime(0.0001, t + fade); s.src.stop(t + fade + 0.05); } catch (e) { } }
  fmTick() {
    var g = this.g, A = this.au; if (!g || g.kind !== 'floor' || !A) return;
    if (!this.state.music || this.preview) { if (this.fm) this.fmStop(0.4); return; }
    if (!this.fm) { if (g.phase !== 'over' && !this.result) this.fmStart(); return; }
    var fm = this.fm, E = this.fmEl;
    if (E && E.audio.currentTime >= FM.loopFrom - 0.03) { try { E.audio.currentTime = FM.loopTo + (E.audio.currentTime - FM.loopFrom); } catch (e) { } }
    // strong plays only while a player with 10 s or less is answering; each turn is a fresh, soft entry at 2:01 minus their clock
    var d = g.clocks[g.turn], live = g.phase === 'q' && !this.state.exit && d <= FM.trigger && d > 0.05;
    if (!live) { if (fm.strong) { this.fmStrongOut(0.45); this.fmLight(true, 0.6); } return; }
    var want = FM.climax - d;
    if (!fm.strong) { this.fmStrongIn(want, 0.45); return; }
    var p = fm.strong.pos0 + (A.ctx.currentTime - fm.strong.ctxT0); if (Math.abs(p - want) > 0.2) this.fmStrongIn(want, 0.25);
  }
  fmLand() { var A = this.au, fm = this.fm; if (!A || !fm) return 0; var lead = 0.35;
    if (fm.strong) { var p = fm.strong.pos0 + (A.ctx.currentTime - fm.strong.ctxT0); if (Math.abs(p - FM.climax) <= 0.15) return 0; }
    return this.fmStrongIn(FM.climax - lead, 0.05) ? lead + 0.02 : 0; }
  fmStop(fade) { var A = this.au, fm = this.fm; if (!A || !fm) { this.fm = null; return; } var f = fade == null ? 0.15 : fade; this.fmStrongOut(f); this.fm = null;
    var E = this.fmEl, t = A.ctx.currentTime; if (E) { try { E.gain.gain.cancelScheduledValues(t); E.gain.gain.setValueAtTime(E.gain.gain.value, t); E.gain.gain.linearRampToValueAtTime(0.0001, t + f); } catch (e) { } setTimeout(function () { try { E.audio.pause(); } catch (e) { } }, (f + 0.1) * 1000); } }
  clkLead(b) { if (b.__lead != null) return b.__lead; var d = b.getChannelData(0), n = Math.min(d.length, Math.floor(b.sampleRate * 0.3)), w = Math.max(1, Math.floor(b.sampleRate / 1000)), env = new Float32Array(n), acc = 0, mx = 0;
    for (var i = 0; i < n; i++) { acc += Math.abs(d[i]) - (i >= w ? Math.abs(d[i - w]) : 0); env[i] = acc / w; if (env[i] > mx) mx = env[i]; }
    var on = 0; for (i = 0; i < n; i++) { if (env[i] > mx * 0.25) { on = i / b.sampleRate; break; } } b.__lead = Math.max(0, on - FLOOR_LEAD); return b.__lead; }
  clkStart(who, remaining) {
    this.clkStop(0.03); var A = this.audio(); if (!A || !this.state.sound || this.preview) return; var b = A.buf.bb_sfx_floor_clock; if (!b) { this.sfxLoad('floorclock'); return; }
    try { var pre = this.clkLead(b), frac = remaining - Math.floor(remaining), pos = pre + FLOOR_LEAD + (frac > 0.04 ? FLOOR_TICK - frac : -frac); if (pos < pre) pos += FLOOR_TICK;
      var src = A.ctx.createBufferSource(), gn = A.ctx.createGain(), t = A.ctx.currentTime; src.buffer = b; src.loop = true; src.loopStart = pre; src.loopEnd = Math.min(b.duration, pre + FLOOR_LOOP);
      gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(SFX_DEF.floorclock[1], t + 0.03); src.connect(gn); gn.connect(A.sfx); src.start(t, pos); this.clk = { src: src, gain: gn, who: who }; } catch (e) { this.clk = null; } }
  clkStop(fade) { var c = this.clk, A = this.au; this.clk = null; if (!c || !A) return; try { var t = A.ctx.currentTime, f = fade == null ? 0.08 : fade; c.gain.gain.cancelScheduledValues(t); c.gain.gain.setValueAtTime(c.gain.gain.value, t); c.gain.gain.linearRampToValueAtTime(0, t + f); c.src.stop(t + f + 0.02); } catch (e) { } }
  floorOver(loser) { var g = this.g, self = this; this.clkStop(0.02); var lag = this.fmLand(); if (lag > 0) setTimeout(function () { self.fmStop(0.12); self.sfx('floorout'); }, lag * 1000); else { this.fmStop(0.12); this.sfx('floorout'); } g.phase = 'over'; g.winner = 1 - loser; g.loser = loser; this.bump(); this.finishGame(); }
  actx() { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; if (!this.ac) this.ac = new AC(); if (this.ac.state === 'suspended') this.ac.resume(); return this.ac; }
  playTune(id) {
    this.stopTune(); if (this.frozen || !TUNES[id]) return;
    try {
      var ctx = this.actx(); if (!ctx) return; var t = ctx.currentTime + 0.08, beat = 0.42, nodes = [], master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
      parseTune(TUNES[id]).forEach(function (n) { var d = n.l * beat; if (n.f) { var o = ctx.createOscillator(), o2 = ctx.createOscillator(), gg = ctx.createGain(); o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = n.f; o2.frequency.value = n.f * 2; gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(0.12, t + 0.02); gg.gain.exponentialRampToValueAtTime(0.0001, t + d * 0.95); o.connect(gg); o2.connect(gg); gg.connect(master); o.start(t); o2.start(t); o.stop(t + d); o2.stop(t + d); nodes.push(o, o2); } t += d; });
      this.tune = { master: master, nodes: nodes };
    } catch (e) { }
  }
  stopTune() { var T = this.tune; this.tune = null; if (!T) return; try { T.master.gain.value = 0; T.nodes.forEach(function (n) { try { n.stop(); } catch (e) { } }); } catch (e) { } }
  replayTune() { var g = this.g; if (!g || !g.audio || g.phase !== 'q') return; this.playTune(g.qs[g.i].tune); }
  /* topics */
  goTopics() { this.goTab('topics'); }
  quickPlay() { this.snd('deal'); this.openLobby(false, this.randomTopic(this.state.mode === 'extreme')); }
  onTopicQuery(e) { this.setState({ tq: String(e && e.target ? e.target.value : '').slice(0, 30) }); }
  clearTopicQuery() { this.setState({ tq: '' }); }
  tabTopicsList() { this.setState({ topicsTab: 'topics' }); }
  tabTours() { this.setState({ topicsTab: 'tours' }); }
  playCategory(cat) { var ids = this.liveTopics().filter(function (t) { return cat === 'Popular' ? true : t.cat === cat; }).map(function (t) { return t.id; }); if (cat === 'Popular') ids = this.popularIds(); this.snd('deal'); this.openLobby(false, ids[Math.floor(Math.random() * ids.length)]); }
  popularIds() { return this.liveTopics().slice().sort(function (a, b) { return topicPlays(b.id) - topicPlays(a.id); }).slice(0, 6).map(function (t) { return t.id; }); }
  openChallenge() { this.setState({ challenge: true }); }
  makePack(tid, seed, friend) { var n = CFG.rules.rounds || 7, full = bankFor(CFG, tid); return pickPack(full, Math.min(n, full.length), this.prof.seen, friend ? [{ name: friend, level: 6 }] : [], this.now(), TW.rng(seed % 99991 + 1)).map(function (q) { return q.id; }); }
  ghostRun(pack, lvl) { var sk = 0.5 + Math.min(0.35, (lvl || 3) * 0.02); return pack.map(function (id) { var ok = Math.random() < sk, t = 2 + Math.random() * 5; return { ok: ok, t: Math.round(t * 10) / 10 }; }); }
  ghostScore(run) { var h = 0, sc = 0, n = run.length; run.forEach(function (r, i) { var m = i === n - 1 && CFG.rules.lastDouble ? 2 : 1; if (r.ok) { h += m; sc += Math.round((CFG.rules.minPts + (CFG.rules.maxPts - CFG.rules.minPts) * Math.max(0, 1 - r.t / CFG.rules.qSec))) * m; } }); return { h: h, s: sc }; }
  dailyKey() { var d = new Date(this.now()); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  dailyInfo() { var key = this.dailyKey(), h = hashStr('daily|' + key), live = this.liveTopics().filter(function (t) { return !t.audio && !t.custom; }), t = live.length ? live[h % live.length] : null; if (!t) return null;
    var full = bankFor(CFG, t.id), pack = pickPack(full, Math.min(CFG.rules.rounds || 7, full.length), {}, [], 0, TW.rng(h % 99991 + 1)).map(function (q) { return q.id; });
    var rv = WORLD[hashStr('rival|' + key) % WORLD.length], total = 2600 + h % 2200, mid = new Date(this.now()); mid.setHours(24, 0, 0, 0); var left = Math.max(0, mid.getTime() - this.now());
    var rr = TW.rng(hashStr('ghost|' + key) % 99991 + 1), run = pack.map(function () { var ok = rr() < 0.72, tt = 1.8 + rr() * 5; return { ok: ok, t: Math.round(tt * 10) / 10 }; }), gs = this.ghostScore(run);
    return { run: run, gs: gs, key: key, tid: t.id, topic: t.name, pack: pack, rival: rv, total: total, leftLabel: Math.floor(left / 36e5) + ' h ' + Math.floor(left % 36e5 / 6e4) + ' min' }; }
  dailyRank(hits, score, total, key) { var perf = Math.min(1, (hits / 8) * 0.85 + Math.min(1, score / 140) * 0.15), j = (hashStr(key + '|' + hits + '|' + score) % 100) / 1000; return Math.max(1, Math.round(total * Math.max(0.0004, Math.pow(1 - perf, 1.7) * 0.97 + j))); }
  playDaily() { var D = this.dailyInfo(), P = this.prof; if (!D) return; if (P.daily && P.daily.key === D.key && P.daily.done) { this.toast('Today’s Daily Duel is done. New questions in ' + D.leftLabel + '.'); return; }
    var ch = { id: 'daily-' + D.key, daily: true, friend: D.rival.user, cc: D.rival.cc, tid: D.tid, pack: D.pack, dir: 'in', state: 'play', them: { h: D.gs.h, s: D.gs.s, run: D.run }, me: null, at: this.now() };
    this.playChallenge(ch); }
  playChallenge(ch) {
    var w = WORLD.filter(function (x) { return x.user === ch.friend; })[0] || { user: ch.friend, name: ch.friend, f: true, cc: ch.cc || 'XX', country: '', x: 50, y: 50 };
    this.asyncCh = ch; this.packIds = ch.pack.slice(); this.topicPick = ch.tid; this.chaos = false; this.snd('full');
    this.startGame(2, 'challenge', [this.meProfile(), worldProfile(w, 0, levelInfo(this.prof.xp).level)], 'classic'); this.challengeGame = true;
  }
  checkChallenges() {
    var P = this.prof, now = this.now(), self = this, changed = false; P.ch = P.ch || [];
    P.ch.forEach(function (c) { if (c.state === 'wait' && now >= c.readyAt) { var run = self.ghostRun(c.pack, 4), sc = self.ghostScore(run); c.them = { h: sc.h, s: sc.s, run: run }; if (c.link) { var lw = WORLD[hashStr(c.id) % WORLD.length]; c.friend = lw.user; c.cc = lw.cc; c.link = false; } c.state = 'done'; c.seen = false; changed = true;
      var won = c.me.h > c.them.h || (c.me.h === c.them.h && c.me.s > c.them.s), tie = c.me.h === c.them.h && c.me.s === c.them.s; c.res = tie ? 'draw' : won ? 'won' : 'lost';
      if (self.state.screen === 'hub') { self.sfx(won ? 'ding' : 'toast'); self.toast(c.friend + ' played your ' + topicById(c.tid).name + ' challenge: ' + (tie ? 'a draw' : won ? 'you won' : 'they won') + ' ' + c.me.h + ' : ' + c.them.h + '.'); } } });
    var games = (P.stats && P.stats.games) || 0;
    if (P.tutDone && games >= 2 && !P.ch.some(function (c) { return c.dir === 'in' && c.state === 'play'; }) && !(P.chSeeded && now - P.chSeeded < 3 * 36e5)) {
      var fr = P.friends.length ? P.friends[Math.floor(Math.random() * P.friends.length)] : { name: 'mici_ns', cc: 'RS' }, live = this.liveTopics().filter(function (t) { return !t.audio; }), favs = (P.favs || []).filter(function (id) { return live.some(function (t) { return t.id === id; }); });
      var tid = favs.length ? favs[Math.floor(Math.random() * favs.length)] : live[0].id, pack = this.makePack(tid, Math.floor(Math.random() * 1e6)), run = this.ghostRun(pack, 5), sc = this.ghostScore(run);
      P.ch.unshift({ id: 'c' + now, friend: fr.name, cc: fr.cc, tid: tid, pack: pack, dir: 'in', state: 'play', them: { h: sc.h, s: sc.s, run: run }, me: null, at: now }); P.chSeeded = now; changed = true;
    }
    if (P.ch.length > 8) { P.ch = P.ch.slice(0, 8); changed = true; }
    if (changed) { this.save(); this.bump(); }
  }
  chRematch(c) { var P = this.prof, pack = this.makePack(c.tid, Math.floor(Math.random() * 1e6), c.friend); var nc = { id: 'c' + this.now(), friend: c.friend, cc: c.cc, tid: c.tid, pack: pack, dir: 'out', state: 'play', them: null, me: null, at: this.now() }; P.ch = [nc].concat(P.ch.filter(function (x) { return x.id !== c.id; })); this.save(); this.playChallenge(nc); }
  chDismiss(c) { var P = this.prof; P.ch = (P.ch || []).filter(function (x) { return x.id !== c.id; }); this.save(); this.sfx('close'); this.bump(); }
  closeChallenge() { this.setState({ challenge: false }); }
  challengeLink() {
    var tid = this.state.topic || this.heroId(), t = topicById(tid), text = 'Can you beat me in ' + (t ? t.name : 'DUELBOLT') + '? Same 7 questions, play when you like: duelbolt.app/c/' + Math.random().toString(36).slice(2, 8);
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(function () { }); } catch (e) { }
    this.toast('Link copied. Send it to anyone, then play your run.');
    this.challengeFriend({ name: 'Link challenge', cc: 'XX', link: true });
  }
  challengeFriend(f, tidIn) {
    var tid = tidIn || this.state.topic || this.heroId(), P = this.prof; this.setState({ challenge: false, topic: null });
    var c = { id: 'c' + this.now(), friend: f.name, cc: f.cc || 'XX', tid: tid, pack: this.makePack(tid, Math.floor(Math.random() * 1e6), f.link ? null : f.name), dir: 'out', state: 'play', them: null, me: null, at: this.now(), link: !!f.link };
    P.ch = [c].concat(P.ch || []); this.save(); this.playChallenge(c);
  }
  scrollRanks() { try { var el = document.getElementById('bb-trank'); if (el) el.scrollIntoView({ behavior: this.motionOn() ? 'smooth' : 'auto', block: 'start' }); } catch (e) { } }
  tPrev() { this.setState({ tPeriod: this.state.tPeriod === 'all' ? 'month' : 'prev' }); }
  tNext() { this.setState({ tPeriod: this.state.tPeriod === 'prev' ? 'month' : 'all' }); }
  closeInterests() { this.setState({ interests: null }); }
  finishInterests() { var I = this.state.interests; if (!I || I.length < 1) return; this.prof.favs = I.slice(); this.save(); this.sfx('reward'); this.setState({ interests: null }); if (!this.prof.tutDone) { var selfG = this; setTimeout(function () { selfG.guideOpen(); }, 500); return; } this.toast('Following ' + I.length + ' topics. Tap one to play.'); }
  toggleInterest(id) { var I = (this.state.interests || []).slice(), i = I.indexOf(id); if (i >= 0) I.splice(i, 1); else I.push(id); this.sfx(i >= 0 ? 'deselect' : 'select', { rate: i >= 0 ? 1 : 1 + Math.min(I.length, 8) * 0.04 }); this.setState({ interests: I }); }
  tours() {
    var wk = weekNum(this.now()), r = TW.rng(wk * 97 + 5), live = this.liveTopics().filter(function (t) { return !t.audio; }), pick = shuffled(live, r).slice(0, 4), P = this.prof;
    var nextMon = new Date(this.now()); nextMon.setHours(0, 0, 0, 0); nextMon.setDate(nextMon.getDate() + (((8 - nextMon.getDay()) % 7) || 7));
    return pick.map(function (t, i) { var key = wk + ':' + t.id, best = (P.tours || {})[key] || 0, players = 300 + Math.floor(r() * 4000), prize = [300, 500, 400, 800][i];
      var rank = best ? Math.max(1, Math.round(players * Math.max(0.002, 1 - best / 150))) : 0;
      return { tid: t.id, key: key, name: t.name + ' ' + TOUR_KIND[i], ends: nextMon - this.now(), players: players, prize: prize, best: best, rank: rank }; }, this);
  }
  playTour(T) { this.tourKey = T.key; this.snd('deal'); this.openLobby(false, T.tid); }
  openTopic(id) { this.sfx('tap'); this.setState({ topic: id, tab: 'topics', screen: 'hub', tPeriod: 'month', tBoard: 'global', challenge: false }); try { var hm = document.querySelector('.tw .hub-main'); if (hm) hm.scrollTop = 0; } catch (e) { } }
  closeTopic() { this.setState({ topic: null, challenge: false }); }
  topicBg(e) { if (e && e.target === e.currentTarget) this.closeTopic(); }
  topicOnline() { this.sfx('play'); var id = this.state.topic; this.setState({ topic: null, mode: 'classic' }); this.topicPick = id; this.openLobby(false, id); }
  topicFloor() { this.sfx('play'); var id = this.state.topic; this.setState({ topic: null, mode: 'extreme' }); this.topicPick = id; this.openLobby(false, id); }
  topicCpu() { var id = this.state.topic; this.topicPick = id; this.setState({ topic: null, mode: 'classic', cpu: Object.assign({}, this.state.cpu, { open: true }) }); }
  openPicker() { this.sfx('open'); this.setState({ picker: true }); }
  navPlay() { var P = this.prof, live = this.liveTopics().map(function (t) { return t.id; }); if (P.tutDone && P.lastT && live.indexOf(P.lastT) >= 0) { this.sfx('play'); this.setState({ mode: P.lastMode === 'extreme' && !topicById(P.lastT).audio ? 'extreme' : 'classic' }); this.openLobby(false, P.lastT); } else this.openPicker(); }
  lobbyChange() { this.cancelLobby(); var self = this; setTimeout(function () { self.openPicker(); }, 60); }
  closePicker() { this.sfx('close'); this.setState({ picker: false }); }
  pickTopic(id) { this.sfx('play'); this.setState({ picker: false, topic: null, mode: 'classic' }); this.openLobby(false, id); }
  pickRandom() { var self = this; if (this.spinning) return; this.spinning = true; this.sfx('shuffle'); this.setState({ pickSpin: true }); setTimeout(function () { self.spinning = false; self.setState({ pickSpin: false }); self.pickTopic(self.randomTopic(false)); }, 1250); }
  pickAll() { this.setState({ picker: false }); this.goTopics(); }
  pickerRoom() { this.setState({ picker: false }); this.openRoom(); }
  pickerCpu() { this.topicPick = null; this.setState({ picker: false, mode: 'classic', cpu: Object.assign({}, this.state.cpu, { open: true }) }); }
  heroId() { var P = this.prof, live = this.liveTopics().map(function (t) { return t.id; }), tod = this.topicOfDay(); if (P.lastT && live.indexOf(P.lastT) >= 0) return P.lastT; var f = (P.favs || []).filter(function (id) { return live.indexOf(id) >= 0; }); return f.indexOf(tod) >= 0 ? tod : (f[0] || tod); }
  heroPlay() { this.sfx('play'); var id = this.heroId(), P = this.prof; this.setState({ mode: id === P.lastT && P.lastMode === 'extreme' && !topicById(id).audio ? 'extreme' : 'classic' }); this.openLobby(false, id); }
  heroOpen() { this.openTopic(this.heroId()); }
  toggleFav() { var P = this.prof, id = this.state.topic; P.favs = P.favs || []; var i = P.favs.indexOf(id); if (i >= 0) P.favs.splice(i, 1); else P.favs.push(id); this.save(); this.bump(); }
  showAllTopics() { this.setState({ allTopics: !this.state.allTopics }); }
  dismissTip() { this.setState({ tip: false }); }
  reportQ(id, text) { this.setState({ report: { id: id, text: text, reason: '' } }); }
  closeReport() { this.setState({ report: null }); }
  sendReport() {
    var R0 = this.state.report; if (!R0 || !R0.reason || this.isBusy('report')) return;
    var self = this; this.load('report', 700); setTimeout(function () { self.sendReportNow(); }, 700);
  }
  sendReportNow() {
    var R0 = this.state.report; if (!R0 || !R0.reason) return;
    try { var list = JSON.parse(window.localStorage.getItem('bb-reports') || '[]'); list.unshift({ id: R0.id, q: R0.text, reason: R0.reason, by: this.prof.name, t: Date.now(), status: 'open' }); window.localStorage.setItem('bb-reports', JSON.stringify(list.slice(0, 200))); } catch (e) { }
    if (this.result) { this.result.reported = this.result.reported || {}; this.result.reported[R0.id] = true; }
    this.setState({ report: null }); this.toast('Thanks. A moderator will check this question.');
  }
  openCpu() { var c = Object.assign({}, this.state.cpu, { open: true }); this.setState({ cpu: c }); }
  closeCpu() { this.setState({ cpu: Object.assign({}, this.state.cpu, { open: false }) }); }
  cpuBg(e) { if (e && e.target === e.currentTarget) this.closeCpu(); }
  playCpu() {
    var c = this.state.cpu;
    this.botLevel = c.lvl; this.chaos = false; this.shuffleBots();
    this.setState({ cpu: Object.assign({}, c, { open: false }) });
    this.snd('deal');
    this.startGame(2, 'cpu');
  }
  startRoom() {
    var n = 2, prof = [this.meProfile()];
    this.botLevel = 'normal'; this.chaos = false; this.shuffleBots();
    var gs = (this.state.room.guests || []).filter(function (x) { return x.status === 'joined'; }), b = 0;
    for (var i = 1; i < n; i++) { var gq = gs[i - 1]; if (gq) { var w = { user: gq.name, name: gq.name, f: true, cc: gq.cc || 'XX', country: CC_NAME[gq.cc] || '', x: 50, y: 50 }; prof.push(worldProfile(w, i - 1, levelInfo(this.prof.xp).level)); } else prof.push(botProfile(b++, i - 1, 'normal')); }
    this.snd('full');
    this.startGame(n, 'room', prof);
  }
  newTable() { var self = this; this.postAd(function () { self.openLobby(self.chaos); }); }
  goHome() {
    this.clearTimers(); this.gid++;
    this.g = null; this.result = null; this.queue = []; this.banner = null; this.lock = false; this.lobby = null; this.rematch = null; this.share = null; this.lvUp = null;
    this.refreshPeriods();
    this.setState({ screen: 'hub', picking: null, multi: null, exit: false, emoteOpen: false, v: this.state.v + 1 });
  }

  tapCard(id, e) {
    if (e && e.detail !== 0 && this.pd && this.pd.id === id) {
      var sc = this.el('tw-hand-scroll');
      var moved = Math.abs(e.clientX - this.pd.x) > 12 || Math.abs(e.clientY - this.pd.y) > 12 || (sc && Math.abs(sc.scrollLeft - this.pd.sl) > 6);
      this.pd = null;
      if (moved) return;
    }
    var g = this.g, S = this.state;
    if (!g || this.lock || g.winner >= 0 || S.picking || this.result) return;
    var c = TW.findIn(g.players[0].hand, id);
    if (!c) return;
    this.frozen = false;
    var jump = g.turn !== 0;
    if (jump) {
      if (TW.jumpIds(g, 0).indexOf(id) < 0) {
        this.snd('bad'); this.shake(document.querySelector('.tw .hc[data-cid="' + id + '"]'));
        this.flash(g.mode === 'extreme' ? 'Out of turn you can only play the exact same card.' : 'Wait for your turn.');
        return;
      }
    } else if (this.tut && TW.canTwist(g, 0) && !TW.isArmed(g, 0)) { this.snd('bad'); this.flash('Press TWIST! first.'); return;
    } else if (TW.legalIds(g, 0).indexOf(id) < 0) {
      this.snd('bad'); this.shake(document.querySelector('.tw .hc[data-cid="' + id + '"]'));
      this.flash(g.pending ? 'You can only play the card you just drew.' : g.chain ? 'Answer the chain with a ' + (g.chain.kind === 'd2' ? '+2' : '+4') + '. Or tap the deck to take it.' : c.kind === 'w4' ? '+4 only when you have no card of the active color.' : "That card doesn't match the top card.");
      return;
    }
    var group = g.pending ? [id] : TW.groupOf(g, 0, id);
    if (group.length > 1) { this.setState({ multi: { ids: group, jump: jump }, picking: null }); return; }
    this.playIds([id]);
  }
  playIds(ids) {
    var g = this.g, c = TW.findIn(g.players[0].hand, ids[0]);
    if (!c) return;
    if (TW.isWild(c) && g.players[0].hand.length > ids.length) { this.setState({ picking: { ids: ids }, multi: null }); return; }
    this.humanPlay(ids, null);
  }
  multiOne() { var m = this.state.multi; if (m) this.playIds([m.ids[0]]); }
  multiAll() { var m = this.state.multi; if (m) this.playIds(m.ids.slice()); }
  pickColor(color) { var pk = this.state.picking; if (!pk || this.lock) return; this.humanPlay(pk.ids, color); }
  humanPlay(ids, color) {
    var g = this.g, self = this;
    var btn = document.querySelector('.tw .hc[data-cid="' + ids[0] + '"] .card');
    var src = btn ? btn.getBoundingClientRect() : null, snap = this.snapHand(), ev;
    try { ev = TW.play(g, 0, ids, color); }
    catch (err) { this.setState({ picking: null, multi: null }); this.flash("That move isn't possible anymore."); return; }
    this.lock = true;
    this.setState({ picking: null, multi: null, v: this.state.v + 1 }, function () { self.afterPlay(ev, src, snap); });
  }
  trackPlay(ev) {
    if (ev.p !== 0 || !this.gs) return;
    var G = this.gs;
    if (ev.jump) G.jumps++;
    if (ev.card.kind !== 'num') G.actions += ev.count;
    if (ev.card.kind === 'w4') G.playedW4 = true;
    if (ev.chainTotal) G.chainMax = Math.max(G.chainMax, ev.chainTotal);
    if (ev.twistCalled) G.twists++;
  }
  afterPlay(ev, src, snap) {
    var self = this, g = this.g, m = this.motionOn(), who = ev.p;
    this.trackPlay(ev);
    this.memPlay(ev);
    this.framePlay(ev);
    if (this.tut) this.tut.note = '';
    this.snd(ev.jump ? 'jump' : 'play');
    if (ev.win) {
      this.slowmo = m; this.bump();
      this.flip(this.el('tw-top'), src, { dur: m ? 1150 : 380, rot: who === 0 ? -24 : 24, force: true, ease: 'cubic-bezier(.15,.85,.1,1)' });
      this.flipHand(snap, 0, 0);
      this.snd(who === 0 ? 'win' : 'lose');
      this.haptic(who === 0 ? [40, 60, 40, 60, 120] : 60);
      this.memEnd(who);
      this.later(function () { self.slowmo = false; self.showResult(); }, m ? 1500 : 450);
      return;
    }
    this.flip(this.el('tw-top'), src, { dur: 380, rot: who === 0 ? -10 : 14, force: true });
    if (ev.colorChanged) this.later(function () { self.pulseColor(); }, m ? 220 : 0);
    var hold = m ? 420 : 150;
    if (ev.jump) this.pushBanner({ t: 'Jump-in!', s: who === 0 ? 'Play continues from you.' : this.nm(who) + ' jumped in.', k: 'jump' });
    if (ev.count > 1) this.pushBanner({ t: '×' + ev.count, s: ev.count === 2 ? 'Two identical cards at once.' : 'Identical cards at once.', k: 'multi' });
    if (TW.isWild(ev.card) && who !== 0) this.pushBanner({ t: COLOR_NAME[ev.color], s: this.nm(who) + ' picked ' + COLOR_NAME[ev.color].toLowerCase() + '.', k: 'col' });
    if (ev.reversed) { this.twistRing(g.dir); this.snd('rev'); this.pushBanner({ t: 'Reverse', s: 'Direction flips.', k: 'rev' }); }
    else if (ev.reverseCancel) { this.snd('rev'); this.pushBanner({ t: 'Reverse ×2', s: 'They cancel out.', k: 'rev' }); }
    else if (ev.reverseAsSkip) { this.snd('skip'); this.pushBanner({ t: 'Reverse', s: 'With two players it works as a skip.', k: 'rev' }); }
    else if (ev.card.kind === 'skip') {
      this.snd('skip');
      var sk = ev.skippedList || [ev.skipped];
      this.pushBanner({ t: sk.length > 1 ? 'Skip ×' + sk.length : 'Skip', s: sk.length > 1 ? 'Skipped: ' + sk.map(function (p) { return p === 0 ? 'you' : self.nm(p); }).join(' and ') + '.' : (sk[0] === 0 ? 'You lose your turn.' : this.nm(sk[0]) + ' loses a turn.'), k: 'skip' });
    }
    if (ev.chainKind) {
      var v = g.turn, tot = ev.chainTotal;
      this.snd('chain', tot);
      this.pushBanner({ t: '+' + tot, s: v === 0 ? 'Answer it or take ' + plCards(tot) + '!' : (tot > ev.chainAdd ? 'The chain grows! ' : 'Chain! ') + this.nm(v) + ' must answer.', k: 'pen' });
      if (tot >= 8) {
        this.shake(document.querySelector('.tw .piles'), true); this.haptic([20, 30, 20]);
      }
    }
    if (ev.penalty) {
      var pv = ev.penalty.p, k = ev.penalty.cards.length;
      this.pushBanner({ t: ev.card.kind === 'd2' ? '+2' : '+4', s: pv === 0 ? 'Take ' + plCards(k) + '. You lose your turn.' : this.nm(pv) + ' takes ' + plCards(k) + '.', k: 'pen' });
      this.later(function () { self.snd('pen'); }, m ? 260 : 0);
      if (pv === 0) this.flipHand(snap, 280, 110);
      else { this.flipHand(snap, 0, 0); this.ghostsTo(pv, k, 280); this.later(function () { self.shake(self.el('tw-seat-' + pv)); }, 300 + k * 90); }
      hold += m ? 300 + k * 100 : 0;
    } else this.flipHand(snap, 0, 0);
    if (ev.falseTwist) this.falseTwistFx(ev.falseTwist, 0);
    if (ev.twistCalled) { this.snd('twist'); this.pushBanner({ t: 'TWIST!', s: who === 0 ? 'Called in time!' : this.nm(who) + ' called the last card.', k: 'twist' }); }
    if (ev.twistDue) this.startTwistWatch(who);
    this.later(function () { self.lock = false; self.bump(); self.scheduleAI(); self.scheduleJumps(); }, hold);
  }
  afterTake(ev, snap, p) {
    var m = this.motionOn(), k = ev.cards.length;
    this.memTake(ev, p);
    if (ev.type === 'accept') { this.snd('pen'); this.pushBanner({ t: '+' + ev.total, s: p === 0 ? 'You take ' + plCards(k) + '.' : this.nm(p) + ' takes ' + plCards(k) + '.', k: 'pen' }); if (p === 0) this.haptic(80); }
    else this.snd('draw');
    if (ev.falseTwist) this.falseTwistFx(ev.falseTwist, 200);
    if (ev.refilled) this.pushBanner({ t: 'Reshuffled', s: 'The discard pile became the new deck.', k: 'mix' });
    if (p === 0) this.flipHand(snap, 0, k > 1 ? 80 : 0); else if (k) this.ghostsTo(p, k, 0);
    return m ? Math.min(1400, 450 + k * 80) : 250;
  }
  drawCard(auto) {
    var g = this.g, self = this, m = this.motionOn();
    if (!g || this.lock || g.winner >= 0 || g.turn !== 0 || this.result) return;
    if (g.pending) { this.flash('Play the drawn card or keep it.'); return; }
    if (this.tut && TW.legalIds(g, 0).length) { this.flash(g.chain ? 'Stack your +2 instead. Tap the raised card.' : 'You have a playable card. Tap it.'); return; }
    this.frozen = false; this.lock = true; this.autoNote = '';
    var snap = this.snapHand(), ev = TW.draw(g, 0);
    this.setState({ multi: null, v: this.state.v + 1 }, function () {
      var wait = self.afterTake(ev, snap, 0);
      if (ev.type === 'accept') { self.later(function () { self.lock = false; self.bump(); self.scheduleAI(); self.scheduleJumps(); }, wait); return; }
      if (!ev.cards.length) { self.flash('No cards left to draw. Turn passes.'); self.later(function () { self.lock = false; self.bump(); self.scheduleAI(); }, 500); return; }
      if (ev.playable) {
        if (auto === true) { self.later(function () { self.lock = false; if (self.g === g && g.pending && g.turn === 0) TW.pass(g, 0); self.bump(function () { self.scheduleAI(); }); }, m ? 450 : 100); return; }
        self.later(function () {
          self.lock = false; self.bump();
          var b = document.querySelector('.tw .hc[data-cid="' + ev.cards[0].id + '"]');
          if (b && b.scrollIntoView) { try { b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: m ? 'smooth' : 'auto' }); } catch (e) { } }
        }, m ? 380 : 50);
        return;
      }
      if (auto !== true) self.flash("The drawn card doesn't fit. Turn passes.");
      self.later(function () { self.lock = false; self.bump(); self.scheduleAI(); self.scheduleJumps(); }, m ? 650 : 250);
    });
  }
  playPending() { var g = this.g; if (g && g.pending && g.turn === 0) this.tapCard(g.pending.cardId, null); }
  keepPending() {
    var g = this.g, self = this;
    if (!g || !g.pending || this.lock || g.turn !== 0) return;
    TW.pass(g, 0);
    this.setState({ multi: null, picking: null, v: this.state.v + 1 }, function () { self.scheduleAI(); self.scheduleJumps(); });
  }
  cancelPick() { this.setState({ picking: null }); }
  cancelPickBg(e) { if (e && e.target === e.currentTarget) this.cancelPick(); }

  falseTwistFx(ft, delay) {
    var self = this, p = ft.p;
    this.pushBanner({ t: 'False TWIST!', s: p === 0 ? 'You didn’t end on one card. Draw 2.' : this.nm(p) + ' called TWIST! too early. Draws 2.', k: 'pen' });
    this.later(function () { self.snd('pen'); if (p !== 0) self.ghostsTo(p, ft.cards.length, 0); else self.haptic([60, 40, 60]); }, delay || 0);
    if (p !== 0) this.botSay(p, 'caught', 0, 0.6);
  }
  /* ---------- TWIST! ---------- */
  startTwistWatch(p) {
    if (this.tut) return;
    var g = this.g, self = this, due = TW.dueOf(g, p);
    if (!due) return;
    var key = due.at;
    var valid = function () { var d = TW.dueOf(g, p); return self.g === g && d && d.at === key && g.winner < 0; };
    var others = []; for (var q = 1; q < g.n; q++) if (q !== p) others.push(q);
    var lv = this.botLevel, catchP = (lv === 'easy' ? CFG.bots.catchEasy : lv === 'hard' ? CFG.bots.catchHard : CFG.bots.catchNormal) / 100;
    if (p === 0) {
      if (others.length && Math.random() < catchP) this.later(function () { if (valid() && !self.lock) self.doCatch(p, others[Math.floor(Math.random() * others.length)]); }, (lv === 'hard' ? 800 : 1200) + Math.random() * 2400);
    } else if (others.length && Math.random() < 0.35) this.later(function () { if (valid() && !self.lock) self.doCatch(p, others[Math.floor(Math.random() * others.length)]); }, 1500 + Math.random() * 2600);
  }
  doCatch(target, catcher) {
    var g = this.g, self = this;
    if (!g) return;
    var snap = target === 0 ? this.snapHand() : null, ev = TW.catchTwist(g, target);
    if (!ev) return;
    if (catcher === 0 && this.gs) this.gs.catches++;
    this.pushFrame({ p: catcher, card: null, chain: 0, big: 'Caught!', caption: (catcher === 0 ? 'You' : this.nm(catcher)) + ' caught ' + (target === 0 ? 'you' : this.nm(target)) + ' without TWIST!. Draw 2.', kind: 'catch' });
    var by = catcher > 0 ? this.nm(catcher) + ' caught you! ' : '';
    this.pushBanner({ t: 'Caught!', s: target === 0 ? by + 'No TWIST!. Draw 2.' : this.nm(target) + ' forgot TWIST! and draws 2.', k: 'pen' });
    this.snd('pen'); this.haptic([60, 40, 60]);
    this.addGrudge(target, catcher, 3);
    this.botSay(catcher, 'catcher', target, 0.9);
    this.botSay(target, 'caught', catcher, 0.7);
    this.bump(function () {
      if (target === 0) self.flipHand(snap, 0, 120);
      else { self.ghostsTo(target, ev.cards.length, 0); self.later(function () { self.shake(self.el('tw-seat-' + target)); }, 300); }
    });
  }
  pressTwist() {
    var g = this.g;
    if (!g || g.winner >= 0) return;
    var r = TW.callTwist(g, 0);
    if (!r.ok) return;
    this.frozen = false; this.snd('color'); this.haptic(25);
    this.flash(g.mode === 'extreme' ? 'TWIST! called. Now get down to one card, or it’s +2.' : (g.turn === 0 ? 'TWIST! called. Now play your card.' : 'TWIST! called. Now jump in.'));
    this.bump();
  }
  catchIt() {
    var g = this.g;
    if (!g) return;
    var d = g.dues.filter(function (x) { return x.p !== 0; })[0];
    if (d) this.doCatch(d.p, 0);
  }

  /* ---------- computer & simulated players ---------- */
  levelOf(p) { var pr = this.pf(p); return pr.kind === 'bot' ? (pr.lvl || this.botLevel) : this.botLevel; }
  aiDelay(p) {
    var m = this.motionOn(), human = this.pf(p).kind === 'human';
    var base = m ? (human ? 900 : 720) : 420;
    return (base + Math.random() * (human ? 900 : 320) + Math.min(this.queue.length, 2) * 240) * (this.tut ? 1.7 : 1);
  }
  scheduleAI() {
    var g = this.g, self = this;
    if (!g || this.state.screen !== 'game' || g.winner >= 0 || g.turn === 0 || this.frozen || this.aiTimer || this.lock || this.state.exit) return;
    if (this.tut && TW.jumpIds(g, 0).length) return;
    this.aiTimer = this.later(function () { self.aiTimer = null; self.aiAct(); }, this.aiDelay(g.turn));
  }
  scheduleJumps() {
    var g = this.g, self = this;
    if (!g || g.mode !== 'extreme' || g.winner >= 0 || this.frozen || this.tut) return;
    var key = g.moves;
    for (var p = 1; p < g.n; p++) {
      if (p === g.turn || !TW.aiJump(g, p)) continue;
      var lv = this.levelOf(p);
      if (Math.random() > (lv === 'easy' ? 0.3 : lv === 'hard' ? 0.6 : 0.45)) continue;
      var lo = lv === 'easy' ? 2000 : lv === 'hard' ? 1200 : 1600, span = lv === 'easy' ? 500 : lv === 'hard' ? 400 : 600;
      (function (p) {
        self.later(function () {
          if (self.g !== g || g.moves !== key || self.lock || g.winner >= 0 || self.state.exit || self.state.rules) return;
          var j = TW.aiJump(g, p);
          if (j) self.botPlay(p, j.ids, j.color);
        }, lo + Math.random() * span);
      })(p);
    }
  }
  botPlay(p, ids, color) {
    var g = this.g, self = this;
    var av = this.seatAv(p), src = av ? av.getBoundingClientRect() : null, snap = this.snapHand(), ev;
    var lv = this.levelOf(p), callP = (lv === 'easy' ? CFG.bots.callEasy : lv === 'hard' ? CFG.bots.callHard : CFG.bots.callNormal) / 100;
    if (g.players[p].hand.length - ids.length === 1 && Math.random() < callP) TW.callTwist(g, p);
    try { ev = TW.play(g, p, ids, color); }
    catch (err) { this.lock = false; this.aiNote = ''; this.bump(function () { self.scheduleAI(); }); return; }
    this.lock = true; this.aiNote = '';
    this.setState({ picking: null, multi: null, v: this.state.v + 1 }, function () { self.afterPlay(ev, src, snap); });
  }
  aiAct() {
    var g = this.g, self = this, m = this.motionOn();
    if (!g || g.winner >= 0 || g.turn === 0 || this.lock) return;
    if (this.state.exit || this.state.rules) { this.later(function () { self.aiAct(); }, 400); return; }
    var p = g.turn, mv = this.personaMove(g, p, this.levelOf(p));
    if (mv.action === 'draw') {
      var snap = this.snapHand(), ev = TW.draw(g, p);
      this.aiNote = ev.type === 'accept' ? this.nm(p) + ' takes the penalty' : this.nm(p) + ' draws';
      this.lock = true;
      this.bump(function () {
        var wait = self.afterTake(ev, snap, p);
        self.later(function () {
          self.lock = false; self.aiNote = '';
          if (ev.playable) { self.bump(); self.aiAct(); }
          else self.bump(function () { self.scheduleAI(); self.scheduleJumps(); });
        }, Math.max(wait, m ? 600 : 300));
      });
      return;
    }
    if (mv.action === 'pass') { TW.pass(g, p); this.bump(function () { self.scheduleAI(); self.scheduleJumps(); }); return; }
    var c = TW.findIn(g.players[p].hand, mv.cardId), ids = mv.ids || [mv.cardId];
    if (TW.isWild(c)) {
      this.aiNote = this.nm(p) + ' is picking a color…';
      this.lock = true; this.bump();
      this.later(function () { self.lock = false; if (self.g === g && g.turn === p) self.botPlay(p, ids, mv.color); else self.scheduleAI(); }, m ? 700 : 350);
    } else this.botPlay(p, ids, mv.color);
  }



  /* ---------- friends ---------- */
  onFriendQuery(e) { this.setState({ fq: String(e && e.target ? e.target.value : '').slice(0, 24) }); }
  toggleAllRecent() { this.setState({ allRecent: !this.state.allRecent }); }
  addFriend(r) { var P = this.prof; if (P.friends.some(function (f) { return f.name === r.name; })) return; P.friends.unshift({ name: r.name, cc: r.cc || 'XX' }); this.save(); this.snd('join'); this.toast('Added ' + r.name + ' as a friend.'); }
  isOnline(n) { return (hashStr(n) + new Date(this.now()).getHours()) % 3 !== 0; }
  inviteFriend(f) {
    var self = this, R0 = this.state.room, on = this.isOnline(f.name), guests = [{ name: f.name, cc: f.cc, status: on ? 'invited' : 'notified' }], size = 2;
    this.setState({ screen: 'room', room: Object.assign({}, R0, { tab: 'host', guests: guests, size: size, copied: '', joinMsg: '' }) });
    this.toast(on ? 'Invite sent to ' + f.name + '.' : f.name + ' is offline. Notification sent. Empty seats go to bots when you start.');
    if (on) setTimeout(function () { var R1 = self.state.room; self.setRoom({ guests: (R1.guests || []).map(function (x) { return x.name === f.name ? Object.assign({}, x, { status: 'joined' }) : x; }) }); self.snd('join'); }, 2600);
  }

  /* ---------- guided first game ---------- */
  buildTutorial() {
    var C = function (id, color, kind, value) { var c = { id: id, color: color, kind: kind }; if (kind === 'num') c.value = value; return c; };
    var g = TW.newGame(4, { mode: 'extreme', first: 0 });
    g.mode = 'extreme'; g.turn = 0; g.dir = 1; g.chain = null; g.pending = null; g.dues = []; g.moves = 0;
    g.players[0].hand = [C(901, 'coral', 'num', 9), C(902, 'violet', 'd2'), C(903, 'violet', 'num', 7), C(904, 'amber', 'num', 6), C(905, 'amber', 'num', 8)];
    g.players[1].hand = [C(911, 'coral', 'num', 3), C(912, 'violet', 'num', 2), C(913, 'amber', 'num', 1), C(914, 'teal', 'num', 9), C(915, 'coral', 'num', 5), C(916, 'violet', 'num', 4)];
    g.players[2].hand = [C(921, 'teal', 'num', 3), C(922, 'violet', 'num', 7), C(923, 'amber', 'num', 2), C(924, 'amber', 'num', 4), C(925, 'teal', 'num', 1), C(926, 'coral', 'num', 6), C(927, 'violet', 'num', 9)];
    g.players[3].hand = [C(931, 'teal', 'd2'), C(932, 'amber', 'num', 5), C(933, 'amber', 'num', 9), C(934, 'coral', 'num', 1), C(935, 'teal', 'num', 6), C(936, 'violet', 'num', 3)];
    var deck = [], id = 950, cols = ['coral', 'teal', 'violet', 'coral', 'teal'];
    for (var i = 0; i < 24; i++) deck.push(C(id++, cols[i % cols.length], 'num', 1 + (i * 3) % 5));
    g.deck = deck; g.discard = [C(900, 'coral', 'num', 4)]; g.color = 'coral';
    return g;
  }
  startPick(id) { var P = this.prof; P.favs = [id]; this.save(); this.sfx('play'); this.setState({ start: false }); this.startTutorial(); }
  startSurprise() { var ids = START_IDS.filter(function (x) { return !!topicById(x) && !topicById(x).audio; }); this.startPick(ids[Math.floor(Math.random() * ids.length)]); }
  startEdit() { this.setState({ start: false }); this.startEditing = true; this.editProfile(); }
  startTutorial() {
    var P = this.prof, tid = (P.favs && P.favs[0]) || this.topicOfDay();
    if (topicById(tid).audio) tid = (P.favs || []).filter(function (x) { return !topicById(x).audio; })[0] || 'capitals';
    this.chaos = false; this.topicPick = tid;
    var bot = botProfile(0, 0, 'easy');
    this.startGame(2, 'tutorial', [this.meProfile(), bot], 'classic');
    this.tut2 = { said: '' };
  }
  skipTutorial() { this.finishTutorial(true); }
  finishTutorial(skipTour) {
    var tid = this.g ? this.g.tid : null; this.tut = null; this.tut2 = null; this.prof.tutDone = true; this.prof.tourDone = true; this.prof.fresh = false; this.save();
    this.result = null; this.g = null;
    if (skipTour === 'edit') { this.goHome(); this.afterTutEdit = true; this.editProfile(); return; }
    if (tid) { this.setState({ mode: 'classic' }); this.openLobby(false, tid); return; }
    this.goHome();
  }
  tutEdit() { this.finishTutorial('edit'); }
  /* guide intro sheet (new players, after interests) */
  guideOpen() { this.toastK++; this.toastText = ''; this.guide = { open: true }; this.sfx('volt'); this.bump(); }
  guideGo() { this.guide = null; this.sfx('play'); this.startTutorial(); }
  guideSkip() { this.guide = null; this.prof.tutDone = true; this.prof.tourDone = true; this.save(); this.sfx('close'); this.bump(); this.toast('You can replay the guide any time in Profile › Settings.'); }
  replayGuide() { this.prof.tourDone = false; this.goTab('play'); var self = this; setTimeout(function () { self.guideOpen(); }, 350); }
  voltCoach() {
    var g = this.g, T = this.tut2; if (!T || !g || g.kind !== 'quiz' || this.vs || this.result) return { show: false };
    var i = g.i, ph = g.phase, ok = g.picks[0] != null && g.picks[0] === (g.qs[i] || {}).right, opp = this.pf(1).name, n = g.qs.length, title = '', text = '', mood = 'happy';
    if (i === 0) {
      if (ph === 'intro') { title = 'Question 1 of ' + n; text = 'You have ' + g.sec + ' seconds per question. The faster you answer, the more points: up to 20.'; }
      else if (ph === 'q') { if (g.picks[0] == null) { title = 'Tap your answer'; text = 'Pick the one you think is right. No second chances, so trust your gut!'; mood = 'think'; } else { title = 'Locked in'; text = 'Now we wait for ' + opp + '. Their face lights up when they answer.'; } }
      else { title = ok ? 'Nice one!' : 'Not quite'; text = ok ? 'That’s one right. The points next to it (+' + g.last[0] + ') only matter in a tie, and speed earns more.' : 'The right answer glows teal. You’ll get the next one!'; mood = ok ? 'wow' : 'think'; }
    } else if (i === n - 1) {
      if (ph === 'intro') { title = 'Last question'; text = 'It counts as two right answers. A comeback is always possible!'; mood = 'wow'; }
      else if (ph === 'q') { title = 'Counts as two'; text = 'A right answer here is worth two. Make it count!'; mood = 'wow'; }
      else { title = 'That’s the game!'; text = 'Let’s see how you did.'; }
    } else {
      if (ph === 'intro' || ph === 'q') { title = 'Who’s ahead?'; text = 'The bar under your names shows who’s winning. Teal is you.'; }
      else { title = ok ? 'You’re getting it!' : 'Keep going'; text = ok ? 'Answering in under 2 seconds is Lightning fast: bonus feeling, max points.' : 'Every question is a new chance.'; mood = ok ? 'wow' : 'happy'; }
    }
    var key = i + ph + (g.picks[0] != null); if (T.said !== key) { T.said = key; var self = this; setTimeout(function () { self.sfx('volt'); }, 120); }
    return { show: true, title: title, text: text, cls: 'coach volt-' + mood };
  }
  /* ----- app tour (spotlight) ----- */
  tourSteps() {
    return [
      { sel: '.hero', t: 'Your fastest way in', s: 'One tap on Play starts a duel in this topic. It remembers what you played last.' },
      { sel: '.home .tgrid', t: 'Your topics', s: 'Tap a topic to see its leaderboard, your level and more ways to play: Floor duel, Challenge, Practice.' },
      { sel: '.nav-play', t: 'The big Play button', s: 'Pick any topic, or hit Surprise me. Private rooms and games vs the computer are here too.' },
      { sel: '.nav-b[data-tab="topics"]', t: 'Topics', s: '22 topics, categories and weekly tournaments with coin prizes.' },
      { sel: '.nav-b[data-tab="ranks"]', t: 'Ranks', s: 'Climb the weekly league and the topic leaderboards: friends, your country, the world.' },
      { sel: '.nav-b[data-tab="profile"]', t: 'Your profile', s: 'Change your face, see your stats and find all settings, including sound and music.' },
      { sel: '.hub-stats', t: 'Streaks, quests & coins', s: 'Play daily to keep your streak. Quests give coins, and coins buy styles in the shop.' }
    ];
  }
  startTour() {
    if (this.state.screen !== 'hub') return; var self = this;
    this.setState({ tab: 'play', topic: null, picker: false });
    this.tour = { i: -1, rect: null }; setTimeout(function () { self.tourNext(); }, 250);
    if (!this.tourResize) { this.tourResize = function () { if (self.tour) self.tourMeasure(); }; try { window.addEventListener('resize', this.tourResize); } catch (e) { } }
  }
  tourEl(st) { var els = st.sel.split(',').map(function (x) { return document.querySelector('.tw ' + x.trim()); }).filter(Boolean); var el = els[0]; if (!el) return null; var r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 ? el : null; }
  tourNext() {
    var T = this.tour; if (!T) return; var steps = this.tourSteps(), i = T.i + 1;
    while (i < steps.length && !this.tourEl(steps[i])) i++;
    if (i >= steps.length) return this.tourEnd();
    T.i = i; var el = this.tourEl(steps[i]); try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { }
    this.sfx(i === 0 ? 'volt' : 'tour'); var self = this; setTimeout(function () { self.tourMeasure(); }, 260); this.tourMeasure();
  }
  tourMeasure() { var T = this.tour; if (!T) return; var st = this.tourSteps()[T.i]; if (!st) return; var el = this.tourEl(st); if (!el) return; var r = el.getBoundingClientRect(); T.rect = { x: r.left, y: r.top, w: r.width, h: r.height }; this.bump(); }
  tourBg(e) { if (e && e.target === e.currentTarget) this.tourNext(); }
  tourSkip() { this.tourEnd(true); }
  tourEnd(skipped) {
    this.tour = null; var P = this.prof, first = !P.tourDone; P.tourDone = true;
    if (first && !P.welcomeGift) { P.welcomeGift = true; P.coins += 200; this.sfx('bigreveal'); this.later ? this.later(function () { }, 0) : 0; this.toast('Welcome gift: +200 coins. Have fun!'); }
    else if (!skipped) this.sfx('ding');
    this.save(); this.bump();
  }
  tutMove(g, p) {
    var q = this.tut.script[p], nx = q && q[0];
    if (nx === 'draw') { q.shift(); return { action: 'draw' }; }
    if (nx != null) { var c = TW.findIn(g.players[p].hand, nx); if (c && TW.legalIds(g, p).indexOf(nx) >= 0) { q.shift(); return { action: 'play', cardId: nx, ids: [nx], color: c.color }; } }
    return null;
  }
  coachView(g, myTurn) {
    if (!this.tut || !g || g.winner >= 0 || this.result) return { show: false };
    var hand = g.players[0].hand, t, s;
    if (TW.jumpIds(g, 0).length) { t = 'Jump-in!'; s = 'You hold the exact same card as the top one. Tap it now. Even though it’s not your turn.'; }
    else if (myTurn && g.chain) { t = 'Chain!'; s = 'A +2 is on you. Stack your own +2 to pass it on. The next player then takes 4.'; }
    else if (myTurn && TW.isArmed(g, 0)) { t = 'TWIST! called'; s = 'Now play one of your amber cards.'; }
    else if (myTurn && TW.canTwist(g, 0)) { t = 'Two cards left'; s = 'Press TWIST! first, then play. Forget it and anyone can catch you.'; }
    else if (myTurn && hand.length === 1) { t = 'Last card'; s = 'Play it to win!'; }
    else if (myTurn) { t = 'Your turn'; s = 'Match the top card by color or number. Playable cards are raised. Tap one.'; }
    else { t = 'Watch'; s = this.tut.note || (this.nm(g.turn) + ' is playing…'); }
    return { show: true, title: t, sub: s };
  }

  /* ---------- replay of the key moment ---------- */
  cardLabel(c) { if (!c) return ''; if (c.kind === 'num') return COLOR_NAME[c.color] + ' ' + c.value; if (c.kind === 'd2') return '+2'; if (c.kind === 'w4') return '+4'; if (c.kind === 'wild') return 'Wild'; return COLOR_NAME[c.color] + ' ' + KIND_NAME[c.kind].toLowerCase(); }
  pushFrame(f) { if (!this.frames) this.frames = []; this.frames.push(f); if (this.frames.length > 40) this.frames.shift(); }
  framePlay(ev) {
    var nm = ev.p === 0 ? this.prof.name || 'You' : this.nm(ev.p), lab = this.cardLabel(ev.card) + (ev.count > 1 ? ' ×' + ev.count : '');
    var cap = ev.win ? nm + ' plays the last card!' : nm + (ev.jump ? ' jumps in with ' : ' plays ') + lab + (ev.chainTotal ? '. Chain +' + ev.chainTotal : '') + (ev.twistCalled ? ' · TWIST!' : '');
    this.pushFrame({ p: ev.p, card: ev.card, chain: ev.chainTotal || 0, caption: cap, win: !!ev.win, kind: ev.win ? 'win' : ev.jump ? 'jump' : 'play' });
  }
  pickMoment() {
    var F = this.frames || [], i, best = -1, bv = 3;
    for (i = 0; i < F.length; i++) if (F[i].chain > bv) { bv = F[i].chain; best = i; }
    if (best >= 0) { var a = best; while (a > 0 && F[a - 1].chain > 0) a--; return { title: 'Chain +' + bv, list: F.slice(Math.max(0, a, best - 4), Math.min(F.length, best + 2)) }; }
    for (i = F.length - 1; i >= 0; i--) if (F[i].kind === 'catch') return { title: 'Caught!', list: F.slice(Math.max(0, i - 2), i + 2) };
    for (i = F.length - 1; i >= 0; i--) if (F[i].kind === 'jump') return { title: 'Jump-in', list: F.slice(Math.max(0, i - 1), i + 3).concat(F.length - 1 > i + 2 ? [F[F.length - 1]] : []) };
    return { title: 'Last card', list: F.slice(Math.max(0, F.length - 4)) };
  }
  startReplay() {
    var M = this.pickMoment();
    if (!M.list.length) { this.replay = null; return; }
    this.replay = { title: M.title, list: M.list, i: 0, k: 0 };
    var self = this, loop = function () { if (!self.replay || !self.result) return; self.replay.i = (self.replay.i + 1) % (self.replay.list.length + 1); self.replay.k++; self.bump(); self.later(loop, self.replay.i === self.replay.list.length ? 1600 : 1150); };
    this.later(loop, 1300);
  }
  replayView() {
    var R0 = this.replay;
    if (!R0) return { has: false, cur: { card: fakeCard('coral', 'num', 1), avCls: 'av-coral', name: '' }, dots: [] };
    var end = R0.i >= R0.list.length, f = end ? R0.list[R0.list.length - 1] : R0.list[R0.i], pr = this.pf(f.p);
    var isCard = !!f.card && !end;
    return { has: true, title: R0.title, cur: { name: f.p === 0 ? (this.prof.name || 'You') : pr.name, look: pr.look, avCls: pr.av, card: isCard ? cardView(f.card) : fakeCard('amber', 'num', 1), isCard: isCard, isText: !isCard, big: end ? R0.title : f.big || '', hasChain: isCard && f.chain > 0, chain: '+' + f.chain, caption: end ? 'Replay. Tap Share to post it' : f.caption, cls: 'rp-stage ' + (R0.k % 2 ? 'rp-a' : 'rp-b') + (f.kind === 'catch' || f.kind === 'take' ? ' rp-hit' : '') },
      dots: R0.list.map(function (x, j) { return { cls: 'rp-dot' + (j === R0.i ? ' on' : j < R0.i ? ' past' : '') }; }) };
  }
  fxView(kind, m) {
    var out = { hasConfetti: false, confetti: [], fwCls: '', fireworks: [], hasFireworks: false, coins: [], hasCoins: false };
    if (!m) return out;
    if (kind === 'fireworks') { var cols = ['#FF7A66', '#34D1BF', '#FFC447', '#AC8FFF', '#FFFFFF'], fw = []; for (var i = 0; i < 7; i++) { var c = cols[i % 5], sh = []; for (var a = 0; a < 14; a++) { var ang = a / 14 * Math.PI * 2; sh.push(Math.round(Math.cos(ang) * 70) + 'px ' + Math.round(Math.sin(ang) * 70) + 'px 0 1px ' + c); } fw.push({ x: 12 + (i * 37) % 78, y: 10 + (i * 23) % 45, d: i * 380, sh: sh.join(',') }); } out.fireworks = fw; out.hasFireworks = true; }
    else if (kind === 'goldrain') { var cs = []; for (var j = 0; j < 26; j++) cs.push({ x: (j * 41) % 100, d: (j * 137) % 1400, t: 1600 + (j * 89) % 1300 }); out.coins = cs; out.hasCoins = true; }
    else if (kind === 'stars') { out.confetti = CONFETTI.map(function (c) { return Object.assign({}, c, { p: SHAPES.star, cls: c.cls === 'te' || c.cls === 'vi' ? 'am' : 'wh' }); }); out.hasConfetti = true; }
    else { out.confetti = CONFETTI; out.hasConfetti = true; }
    return out;
  }

  /* ---------- computer memory & personalities ---------- */
  initMem() {
    var g = this.g, n = g.n, M = { grudge: [], lacks: [], lastChainBy: -1, said: {} }, P = this.prof, self = this;
    for (var a = 0; a < n; a++) { M.grudge.push([]); M.lacks.push({}); for (var b = 0; b < n; b++) M.grudge[a].push(0); }
    for (var q = 1; q < n; q++) { var pr = this.pf(q), rel = P.botRel && P.botRel[pr.name]; if (pr.kind === 'bot' && rel && rel.grudge > 0) M.grudge[q][0] = rel.grudge; }
    this.mem = M;
    for (var q2 = 1; q2 < n; q2++) if (M.grudge[q2][0] >= 4) (function (q3) { self.later(function () { self.botSay(q3, 'grudge', 0, 1); }, 1800 + q3 * 500); })(q2);
  }
  addGrudge(victim, by, w) { var M = this.mem; if (!M || victim == null || by == null || victim < 0 || by < 0 || victim === by) return; M.grudge[victim][by] += w; }
  topTarget(p) { var M = this.mem; if (!M) return null; var best = null, bv = 1.9; for (var q = 0; q < M.grudge[p].length; q++) if (q !== p && M.grudge[p][q] > bv) { bv = M.grudge[p][q]; best = q; } return best; }
  memPlay(ev) {
    var M = this.mem, g = this.g, self = this;
    if (!M) return;
    M.grudge.forEach(function (row) { for (var i = 0; i < row.length; i++) row[i] *= 0.97; });
    if (ev.card.color) delete M.lacks[ev.p][ev.card.color];
    var tgtBefore = ev.p !== 0 ? this.topTarget(ev.p) : null;
    if (ev.chainKind) M.lastChainBy = ev.p;
    if (ev.penalty) {
      this.addGrudge(ev.penalty.p, ev.p, ev.penalty.cards.length);
      if (tgtBefore != null && tgtBefore === ev.penalty.p) { this.botSay(ev.p, 'revenge', ev.penalty.p, 0.9); M.grudge[ev.p][ev.penalty.p] *= 0.4; }
      else this.botSay(ev.penalty.p, 'hit', ev.p, 0.6);
    }
    (ev.skippedList || (ev.card.kind === 'skip' && ev.skipped != null ? [ev.skipped] : [])).forEach(function (q) { self.addGrudge(q, ev.p, 1); });
    if (ev.p !== 0 && g.players[ev.p].hand.length === 1 && !ev.win) this.botSay(ev.p, 'last', this.topTarget(ev.p) != null ? this.topTarget(ev.p) : 0, 0.5);
  }
  memTake(ev, p) {
    var M = this.mem, g = this.g;
    if (!M) return;
    if (ev.type === 'accept') {
      this.pushFrame({ p: p, card: null, chain: 0, big: '+' + ev.total + ' taken', caption: (p === 0 ? (this.prof.name || 'You') : this.nm(p)) + ' can’t answer. Takes ' + plCards(ev.total) + '.', kind: 'take' });
      if (this.tut) this.tut.note = this.nm(p) + ' couldn’t answer the chain, so ' + (this.pf(p).f ? 'she' : 'he') + ' takes all ' + ev.total + ' cards.';
      var by = M.lastChainBy;
      this.addGrudge(p, by, ev.total);
      if (by > 0 && this.topTarget(by) === p) { this.botSay(by, 'revenge', p, 0.9); M.grudge[by][p] *= 0.4; }
      else this.botSay(p, 'hit', by, 0.7);
      M.lastChainBy = -1;
    } else if (ev.cards && ev.cards.length && g.color) M.lacks[p][g.color] = true;
  }
  memEnd(winner) {
    var M = this.mem, P = this.prof, g = this.g;
    if (!M) return;
    if (winner > 0) this.botSay(winner, 'won', 0, 0.9);
    else if (winner === 0) for (var q = 1; q < g.n; q++) if (Math.random() < 0.5) { this.botSay(q, 'lost', 0, 0.8); break; }
    P.botRel = P.botRel || {};
    for (var b = 1; b < g.n; b++) {
      var pr = this.pf(b);
      if (pr.kind !== 'bot') continue;
      var rel = P.botRel[pr.name] || { grudge: 0, games: 0, lostToYou: 0 };
      rel.games++; if (winner === 0) rel.lostToYou++;
      rel.grudge = Math.min(10, Math.round((rel.grudge * 0.5 + M.grudge[b][0] * 0.4) * 10) / 10);
      P.botRel[pr.name] = rel;
    }
  }
  botSay(p, event, other, prob) {
    if (!this.g || p == null || p <= 0 || this.tut || !CFG.bots.chat) return;
    var pr = this.pf(p), per = pr.persona;
    if (!per) return;
    var now = Date.now(), M = this.mem || { said: {} };
    if (M.said[p] && now - M.said[p] < 5000) return;
    if (Math.random() > (prob || 0.6) * (0.35 + per.t.chat * 0.75)) return;
    var pool = LINES[event] || {}, own = pool[per.id] || [], gen = pool._ || [];
    var list = own.length && Math.random() < 0.6 ? own : gen.length ? gen : own;
    if (!list.length) return;
    var who = other != null && other >= 0 ? (other === 0 ? this.prof.name || 'you' : this.pf(other).name) : 'you';
    var text = list[Math.floor(Math.random() * list.length)].replace('{name}', who), self = this;
    M.said[p] = now;
    this.later(function () { self.showEmote(p, text); }, 400 + Math.random() * 600);
  }
  personaMove(g, p, lv) {
    if (this.tut) { var tm0 = this.tutMove(g, p); if (tm0) return tm0; }
    var base = TW.aiMove(g, p, lv), pr = this.pf(p), per = pr.persona, M = this.mem;
    if (!per || !M || base.action !== 'play' || g.pending) return base;
    var t = per.t, k = lv === 'easy' ? 0.5 : 1, hand = g.players[p].hand, legal = TW.legalIds(g, p);
    if (!legal.length) return base;
    var tgt = this.topTarget(p), n = g.n, nx = TW.step(g, p, 1), pv = TW.step(g, p, -1), best = null, bs = -1e9;
    legal.forEach(function (id) {
      var c = TW.findIn(hand, id);
      if (!c) return;
      var s = id === base.cardId ? 2.5 : 0, pen = c.kind === 'w4' ? 2.5 : c.kind === 'd2' ? 1.5 : c.kind === 'skip' ? 1 : 0;
      s += t.aggr * pen * k;
      if (tgt != null) {
        if (pen && nx === tgt) s += t.rev * 3 * k;
        else if (pen) s -= t.rev * 0.8 * k;
        if (c.kind === 'rev' && n > 2 && pv === tgt) s += t.rev * 1.5 * k;
      }
      if (TW.isWild(c) && hand.length > 3 && !g.chain) s -= t.hoard * 3;
      s += gauss() * (0.4 + t.chaos * 1.6);
      if (s > bs) { bs = s; best = c; }
    });
    if (!best) return base;
    var ids = g.mode === 'extreme' ? TW.groupOf(g, p, best.id) : [best.id];
    if (ids.length > 1 && Math.random() > 0.4 + t.aggr * 0.5) ids = [best.id];
    var color = best.id === base.cardId ? base.color : null;
    if (TW.isWild(best)) {
      var rest = hand.filter(function (x) { return ids.indexOf(x.id) < 0; });
      color = color || TW.bestColor(rest);
      if (tgt != null && Math.random() < t.rev) {
        var lk = Object.keys(M.lacks[tgt] || {}), have = lk.filter(function (cc) { return rest.some(function (x) { return x.color === cc; }); });
        if (have.length) color = have[0]; else if (lk.length && Math.random() < 0.5) color = lk[0];
      }
    }
    return { action: 'play', cardId: best.id, ids: ids, color: color || TW.bestColor(hand) };
  }

  /* ---------- XP, ads ---------- */
  addXp(xp) {
    var P = this.prof, before = levelInfo(P.xp).level;
    P.xp += xp; P.season.xp += xp; P.week.score += xp;
    var after = levelInfo(P.xp).level;
    if (after > before) {
      var labels = [];
      for (var L = before + 1; L <= after; L++) labels.push(this.grant(LEVEL_REWARDS[L] || { coins: 100 }));
      this.lvUp = { level: after, reward: labels.join(', '), at: Date.now() + 3900 }; var selfL = this; setTimeout(function () { if (selfL.lvUp) { selfL.sfx('lvlbig'); selfL.bump(); } }, 3950);
    }
  }
  adsLeftToday() { var P = this.prof, dn = dayNum(this.now()); if (!P.ads || P.ads.day !== dn) P.ads = { day: dn, n: 0 }; return Math.max(0, REWARD_PER_DAY - P.ads.n); }
  adStats() { try { return JSON.parse(window.localStorage.getItem('bb-adstats') || '{}') || {}; } catch (e) { return {}; } }
  adCount(c, what) {
    if (this.frozen || !c) return; var S = this.adStats(), t = isoDay(Date.now()), x = S[c.id] || (S[c.id] = { d: {}, me: {}, clk: {} });
    if (what === 'imp') { x.d[t] = (x.d[t] || 0) + 1; x.me[t] = (x.me[t] || 0) + 1; } else x.clk[t] = (x.clk[t] || 0) + 1;
    try { window.localStorage.setItem('bb-adstats', JSON.stringify(S)); } catch (e) { }
  }
  fillFor(place) { var f = pickAd(CFG, place, { today: isoDay(Date.now()), stats: this.adStats(), cc: this.prof.cc }); if (f && f.src === 'direct') this.adCount(f.c, 'imp'); return f; }
  adClick() { var A = this.ad, f = A && A.fill; if (!f || f.src !== 'direct') return; this.adCount(f.c, 'clk'); try { window.open(f.c.url, '_blank', 'noopener'); } catch (e) { } }
  bannerClick() { var f = this.adBanner; if (!f) return; if (f.src === 'direct') { this.adCount(f.c, 'clk'); try { window.open(f.c.url, '_blank', 'noopener'); } catch (e) { } } else if (f.src === 'house') this.setState({ tab: 'shop' }); }
  showAd(kind, then, extra) {
    if (kind !== 'reward' && (this.prof.noAds || !CFG.ads.enabled || ((this.prof.stats && this.prof.stats.games) || 0) < (CFG.ads.freeGames == null ? 3 : CFG.ads.freeGames) || (kind === 'pre' && Date.now() - (this.lastAdAt || 0) < 60000))) { if (then) then(); return; }
    var secs = kind === 'pre' ? AD_PRE_S : kind === 'post' ? AD_POST_S : AD_REWARD_S;
    var fill = this.fillFor(kind === 'reward' ? 'reward' : 'inter');
    if (!fill) { if (kind === 'reward') this.toast('No ad available right now. Try again later.'); else if (then) then(); return; }
    this.ad = Object.assign({ kind: kind, secs: secs, t0: Date.now(), done: false, then: then || null, fill: fill }, extra || {});
    this.adGen = (this.adGen || 0) + 1;
    this.adLoop(this.adGen); this.bump();
  }
  adLoop(gen) {
    var self = this;
    setTimeout(function () {
      if (self.adGen !== gen || !self.ad) return;
      var A = self.ad, left = A.secs - (Date.now() - A.t0) / 1000;
      if (left <= 0) { A.done = true; if (A.kind === 'reward') { self.snd('coin'); self.bump(); } else self.finishAd(); return; }
      self.bump(); self.adLoop(gen);
    }, 250);
  }
  finishAd() { this.lastAdAt = Date.now(); var A = this.ad, q = this.adQueued; this.ad = null; this.adQueued = null; this.bump(); if (A && A.then) A.then(); if (q) q(); }
  claimAd() { var A = this.ad; if (!A || !A.done) return; if (A.kind === 'reward') { this.prof.coins += A.coins; this.prof.ads.n++; this.save(); this.toast('+' + A.coins + ' coins'); } this.finishAd(); }
  closeAd() { var A = this.ad; if (!A || A.kind !== 'reward') return; A.then = null; this.finishAd(); }
  watchRewardAd() { if (!this.adsLeftToday()) { this.toast('No more reward ads today. Come back tomorrow.'); return; } this.showAd('reward', null, { coins: REWARD_COINS }); }
  doubleCoins() {
    var r = this.result;
    if (!r || r.doubled || !this.adsLeftToday()) return;
    var self = this;
    this.showAd('reward', function () { r.doubled = true; self.bump(); }, { coins: r.coins });
  }
  toggleNoAds() { this.prof.noAds = !this.prof.noAds; this.save(); this.toast(this.prof.noAds ? 'Simulated purchase: ads removed.' : 'Ads are back (demo).'); }
  postAd(fn) {
    var P = this.prof;
    if (!P.noAds && (P.sinceAd || 0) >= CFG.ads.postEvery && CFG.ads.enabled && ((P.stats && P.stats.games) || 0) >= (CFG.ads.freeGames == null ? 3 : CFG.ads.freeGames)) { P.sinceAd = 0; this.save(); this.showAd('post', fn); } else fn();
  }

  /* ---------- rewards ---------- */
  computeRewards(dry) {
    var g = this.g, P = this.prof, win = g.winner === 0 && !g.draw && !g.pending, ev = this.events(), EC = CFG.econ, self = this;
    var correct = g.rights[0], fast = g.kind === 'quiz' ? g.log.filter(function (l) { return l.ok && l.t < 2; }).length : 0, perfect = g.kind === 'quiz' && correct === g.qs.length;
    var match = g.kind === 'floor' ? g.rights[0] * 15 : g.scores[0], finish = g.quit ? 0 : EC.xpBase, victory = win ? EC.xpWin : 0;
    var xp = match + finish + victory + correct * (EC.xpCorrect || 0);
    var ranked = this.source === 'online' || this.source === 'cup', practice = !ranked && this.source !== 'tutorial' && this.source !== 'challenge';
    var mult = (this.chaos ? CFG.events.chaosMult : 1) * (g.tid === this.topicOfDay() ? EC.topicDayMult : 1);
    xp *= mult;
    var coins = EC.coinBase + (win ? EC.coinWin : 0) + (perfect ? EC.perfectCoins : 0);
    if (practice) { xp = Math.round(xp * EC.practicePct / 100); coins = Math.round(coins * EC.practiceCoinPct / 100); }
    var order = g.scores.map(function (sc, p) { return { p: p, sc: sc }; }).sort(function (a, b) { return b.sc - a.sc; }), place = order.findIndex(function (o) { return o.p === 0; });
    var lp = 0, half = false, pts = g.scores[0];
    if (ranked) { lp = Math.max(0, win ? CFG.leagues.win : (place === 1 && g.n > 2 ? CFG.leagues.second : CFG.leagues.loss)); var bots = (this.players || []).filter(function (x) { return x.kind === 'bot'; }).length; if (bots >= 2 && CFG.leagues.botHalf) { lp = Math.round(lp / 2); half = true; } }
    P.played = P.played || {}; var dnp = dayNum(this.now()), newTopic = !(P.played[dnp] || []).some(function (x) { return x === g.tid; });
    var metrics = { games: 1, wins: win ? 1 : 0, correct: correct, fast: fast, fast5: g.kind === 'quiz' ? g.log.filter(function (l) { return l.ok && l.t < 5; }).length : 0, floor: g.kind === 'floor' ? 1 : 0, tune: g.audio ? 1 : 0, topics: newTopic ? 1 : 0, perfect: perfect ? 1 : 0 };
    var done = [];
    if (!dry) {
      P.coins += coins; P.week.score += pts; P.sinceAd = (P.sinceAd || 0) + 1;
      this.addXp(xp);
      var mk = new Date(this.now()).getFullYear() * 12 + new Date(this.now()).getMonth(); P.txm = P.txm || {}; P.txm[mk + ':' + g.tid] = (P.txm[mk + ':' + g.tid] || 0) + xp;
      P.done = P.done || {}; var dl = P.done[g.tid] || [], nq = 0; g.log.forEach(function (l) { if (l.ok && l.id && dl.indexOf(l.id) < 0) { dl.push(l.id); nq++; } }); P.done[g.tid] = dl; this.newQs = nq;
      if (this.tourKey) { P.tours = P.tours || {}; if (pts > (P.tours[this.tourKey] || 0)) P.tours[this.tourKey] = pts; }
      P.tx = P.tx || {}; var tb = tLvl(P.tx[g.tid]); P.tx[g.tid] = (P.tx[g.tid] || 0) + xp; this.tUp = tLvl(P.tx[g.tid]) > tb ? tLvl(P.tx[g.tid]) : 0;
      P.best = P.best || {}; if (!P.best[g.tid] || pts > P.best[g.tid]) P.best[g.tid] = pts;
      P.played[dnp] = (P.played[dnp] || []).concat(newTopic ? [g.tid] : []); Object.keys(P.played).forEach(function (k) { if (+k < dnp - 2) delete P.played[k]; });
      if (ranked) { var lp0 = P.season.lp || 0; P.season.lp = Math.max(0, lp0 + lp); lp = P.season.lp - lp0; }
      var S0 = P.stats; S0.games++; if (win) S0.wins++; S0.correct = (S0.correct || 0) + correct; S0.answered = (S0.answered || 0) + (g.kind === 'quiz' ? g.qs.length : g.log.length); if (perfect) S0.perfect = (S0.perfect || 0) + 1; if (g.kind === 'floor') S0.floor = (S0.floor || 0) + 1; if (g.kind === 'floor' && win) S0.floorWins = (S0.floorWins || 0) + 1; S0.bestScore = Math.max(S0.bestScore || 0, g.kind === 'quiz' ? pts : 0);
      P.quests.list.forEach(function (q) {
        var def = QUEST_POOL.filter(function (x) { return x.id === q.id; })[0];
        if (!def || q.progress >= def.goal || !ranked) return;
        q.progress = Math.min(def.goal, q.progress + (metrics[def.m] || 0));
        if (q.progress >= def.goal) done.push({ t: def.t });
      });
      var dn = dayNum(this.now()), S = P.streak;
      if (S.last !== dn) {
        if (S.last === dn - 1) S.count++;
        else if (S.last === dn - 2 && S.freezeWeek !== weekNum(this.now())) { S.count++; S.freezeWeek = weekNum(this.now()); }
        else { S.count = 1; S.claimed = []; }
        S.last = dn;
      }
      this.save();
    }
    var info = levelInfo(P.xp + (dry ? xp : 0));
    return { xp: xp, coins: coins, lp: lp, half: half, practice: practice, ranked: ranked, level: info.level, pct: info.pct, into: info.into, need: info.need, quests: done, mult: mult, perfect: perfect, correct: correct, match: match, finish: finish, victory: victory, newQs: this.newQs || 0, practiceMult: practice ? EC.practicePct : 100 };
  }
  makeResult(rw) {
    var g = this.g, w = g.winner, self = this, t = topicById(g.tid), opp = this.pf(1), me0 = this.pf(0), P = this.prof, total = bankFor(CFG, g.tid).length, doneN = ((P.done || {})[g.tid] || []).length, lvlNow = levelInfo(P.xp + (this.frozen ? rw.xp : 0));
    var HH = g.hits || g.rights, order = g.scores.map(function (sc, p) { return { p: p, sc: sc, h: HH[p] }; }).sort(function (a, b) { return b.h - a.h || b.sc - a.sc; });
    var rows = order.map(function (o, i) { var pr = self.pf(o.p); return { rank: i + 1, name: o.p === 0 ? pr.name + ' (you)' : pr.name, initial: pr.initial, avCls: pr.av, look: pr.look, flag: pr.flag, hasFlag: !!pr.flag,
      cardsLabel: g.kind === 'floor' ? g.rights[o.p] + ' right' + (o.p === g.loser ? ', clock ran out' : '') : o.sc + ' pts', ptsLabel: g.kind === 'floor' ? '' : o.h + ' right', cls: o.p === w ? 'is-win' : '' }; });
    var wp = this.pf(w), unit = g.kind === 'floor' ? 'right answers' : 'points';
    return {
      w: g.draw ? -1 : w, draw: !!g.draw, name: wp.name, look: wp.look, coins: rw.coins, total: g.scores[0], totalLabel: String(g.scores[0]), unit: unit, rows: rows,
      title: g.pending ? 'Challenge sent' : w === 0 ? 'You win!' : wp.name + ' wins', daily: !!(this.asyncCh && this.asyncCh.daily), dailyLine: this.asyncCh && this.asyncCh.daily && P.daily ? 'Daily Duel: #' + P.daily.rank.toLocaleString('en-US') + ' of ' + P.daily.total.toLocaleString('en-US') + ' today' : '',
      sub: g.pending ? (this.asyncCh && this.asyncCh.link ? 'Whoever opens your link' : opp.name) + ' plays the same ' + g.qs.length + ' questions later. The winner shows up on Home.' : g.kind === 'floor' ? (w === 0 ? opp.name + '’s clock ran out first.' : 'Your clock ran out first.') : (rw.perfect ? 'Flawless! ' : '') + rw.correct + ' of ' + g.qs.length + ' right' + (g.log.length && g.log[g.log.length - 1].ok && g.log[g.log.length - 1].dbl ? '' : '') + ', +' + rw.xp + ' XP' + (g.tieBreak ? '. Speed decided it.' : ''),
      initial: wp.initial, avCls: wp.av,
      xpLabel: '+' + rw.xp + (rw.mult > 1 ? ' (×' + rw.mult + ')' : ''), coinLabel: '+' + rw.coins, hasLp: rw.ranked && rw.lp !== 0, lpLabel: (rw.lp >= 0 ? '+' : '') + rw.lp + (rw.half ? ' (½, bots)' : ''), practiceNote: rw.practice ? 'Practice vs computer: reduced XP and coins, no league points.' : '', hasPracticeNote: rw.practice,
      level: rw.level, lvlPct: rw.pct, canShare: !!this.makeShare(), quests: rw.quests, hasQuests: rw.quests.length > 0, canNewTable: this.source === 'online',
      tUp: this.tUp ? t.name + ': topic level ' + this.tUp + ' reached' : '', hasTUp: !!this.tUp, log: g.log.slice(0, 12), reported: {},
      qu: { two: g.n === 2, multi: g.n > 2, title: g.pending ? 'SENT!' : g.draw ? 'DRAW!' : w === 0 ? 'YOU WIN!' : g.n === 2 ? 'YOU LOSE' : wp.name.toUpperCase() + ' WINS', titleCls: 'qu-t ' + (g.pending || g.draw ? 'draw' : w === 0 ? 'win' : 'lose'), topic: t.name,
        meName: me0.name, meLook: me0.look, meAv: me0.av, meSc: g.kind === 'floor' ? g.rights[0] : (g.hits || g.rights)[0], mePts: g.kind === 'floor' ? 'right' : g.scores[0] + ' pts', meLv: 'Level ' + lvlNow.level, meCls: 'qu-p ' + (g.draw ? 'drew' : w === 0 ? 'won' : 'lost'),
        opName: opp.name, opLook: opp.look, opAv: opp.av, opSc: g.pending ? '?' : g.kind === 'floor' ? g.rights[1] : (g.hits || g.rights)[1], opPts: g.pending ? 'plays later' : g.kind === 'floor' ? 'right' : g.scores[1] + ' pts', opLv: this.asyncCh && this.asyncCh.daily ? 'Played today' : this.source === 'challenge' ? (g.pending ? (this.asyncCh && this.asyncCh.link ? 'Your link' : 'Friend') : 'Friend, level ' + (opp.level || 1)) : opp.kind === 'bot' ? 'Computer' : 'Level ' + (opp.level || 1), opCls: 'qu-p ' + (g.draw ? 'drew' : w === 1 ? 'won' : 'lost'),
        boxes: [{ k: 'Match score', v: rw.match, c: 'b-amber' }, { k: 'Finish bonus', v: '+' + rw.finish, c: 'b-teal' }, { k: 'Victory bonus', v: '+' + rw.victory, c: 'b-sky' }].concat(Math.abs(rw.mult * rw.practiceMult / 100 - 1) > 0.01 ? [{ k: rw.practice ? 'Practice' : 'Bonus', v: '×' + ((rw.mult * rw.practiceMult) / 100).toFixed(1), c: 'b-violet' }] : []).concat([{ k: 'Total XP', v: rw.xp, c: 'b-coral' }]),
        me: { name: me0.name, avCls: me0.av, look: me0.look }, op: { name: opp.name, avCls: opp.av, look: opp.look }, lvlNext: lvlNow.level + 1,
        lvl: lvlNow.level, ringGain: Math.min(100, Math.round(100 * rw.xp / Math.max(1, lvlNow.need))), ringPct: lvlNow.pct, toNext: lvlNow.need - lvlNow.into, gained: rw.xp,
        newQs: rw.newQs + (rw.newQs === 1 ? ' new question completed' : ' new questions completed'), donePct: total ? Math.round(100 * doneN / total) : 0, doneLabel: doneN + ' / ' + total + ' questions in ' + t.name + ' completed' }
    };
  }
  showResult() {
    if (this.source === 'tutorial') { var rw0 = this.computeRewards(false); this.tm = null; this.tUp = 0; this.result = this.makeResult(rw0); this.result.tutorial = true; this.share = null; this.bump(); this.resultFx(); return; }
    var rw = this.computeRewards(false);
    this.tm = null; this.tUp = this.tUp || 0;
    if (this.source === 'cup') this.cupAfterGame();
    if (this.source === 'challenge' && this.asyncCh && this.asyncCh.daily) { var Dd = this.dailyInfo(), gd = this.g, HD = gd.hits || gd.rights, Pd = this.prof, prev = Pd.daily || {}, yKey = (function (t) { var d = new Date(t - 864e5); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); })(this.now());
      Pd.daily = { key: this.asyncCh.id.slice(6), done: true, hits: HD[0], score: gd.scores[0], total: Dd ? Dd.total : 3000, rank: this.dailyRank(HD[0], gd.scores[0], Dd ? Dd.total : 3000, this.asyncCh.id), won: !gd.draw && gd.winner === 0, streak: prev.key === yKey ? (prev.streak || 0) + 1 : 1 }; this.save(); }
    else if (this.source === 'challenge' && this.asyncCh) { var C1 = this.asyncCh, g1 = this.g, HH1 = g1.hits || g1.rights; C1.me = { h: HH1[0], s: g1.scores[0] }; if (C1.them) { C1.state = 'done'; C1.seen = true; C1.res = g1.draw ? 'draw' : g1.winner === 0 ? 'won' : 'lost'; } else { C1.state = 'wait'; C1.readyAt = this.now() + (40 + Math.random() * 60) * 1000; } this.save(); }
    this.result = this.makeResult(rw); this.tUp = 0;
    this.share = null;
    this.bump(); this.resultFx();
  }
  resultFx() {
    var self = this, gid = this.gid; if (this.preview) return;
    this.sfx('stamp', { delay: 0.05 }); var RQ = this.result && this.result.qu; if (RQ && / win/.test(RQ.titleCls || '')) this.sfx('pop', { delay: 0.35 });
    if (!this.state.motion) return;
    setTimeout(function () {
      if (self.gid !== gid) return; var root = document.querySelector('.tw .sheet-res'); if (!root) return;
      var els = [].slice.call(root.querySelectorAll('.qu-sc, .qu-box b')), bi = 0;
      els.forEach(function (el) {
        var txt = el.textContent.trim(), m = txt.match(/^([+×]?)(\d+(?:\.\d+)?)$/); if (!m) return;
        var pre = m[1], target = parseFloat(m[2]), dec = (m[2].split('.')[1] || '').length, isSc = el.classList.contains('qu-sc'), delay = isSc ? 250 : 700 + (bi++) * 280, dur = isSc ? 900 : 600;
        el.textContent = pre + (0).toFixed(dec);
        setTimeout(function () {
          var t0 = performance.now(), lastTick = 0;
          var step = function (now) { var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = pre + (target * e).toFixed(dec); if (now - lastTick > 75 && k < 1 && target > 0) { lastTick = now; self.sfx('point', { vol: 0.55 }); } if (k < 1) requestAnimationFrame(step); else { el.textContent = txt; if (!isSc) self.sfx('land', { vol: 0.45 }); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } };
          requestAnimationFrame(step);
        }, delay);
      });
      setTimeout(function () { if (self.gid === gid && self.result) self.sfx('ding', { vol: 0.6 }); }, 700 + bi * 280 + 900);
    }, 60);
  }
  closeLevelUp() { this.lvUp = null; this.snd('coin'); this.bump(); }
  resPrimary() {
    var self = this;
    if (this.source === 'tutorial') return this.finishTutorial();
    if (this.source === 'challenge') return this.resHome();
    this.postAd(function () {
      if (self.source === 'online') return self.startRematch();
      if (self.source === 'cup') return self.cupContinue();
      var prof = self.players.slice(); self.topicPick = self.g ? self.g.tid : null;
      self.startGame(prof.length, self.source, prof, self.g ? self.g.mode : null);
    });
  }
  resHome() { if (this.source === 'tutorial') return this.tutEdit(); var self = this; this.postAd(function () { self.resHome2(); }); }
  resHome2() { if (this.source === 'challenge') { this.goHome(); this.setState({ tab: 'play' }); return; } if (this.source === 'cup') { this.clearTimers(); this.gid++; this.g = null; this.result = null; this.setState({ screen: 'cup' }); return; } this.goHome(); }

  /* ---------- rematch (simulated) ---------- */
  startRematch() {
    var self = this, g = this.g;
    this.result = null;
    this.rematch = { list: [] };
    for (var p = 1; p < g.n; p++) {
      var pr = this.pf(p), accept = pr.kind === 'bot' ? true : Math.random() < 0.7;
      this.rematch.list.push({ p: p, status: 'wait', accept: accept, at: pr.kind === 'bot' ? 500 + Math.random() * 700 : 900 + Math.random() * 2200 });
    }
    this.bump();
    this.rematch.list.forEach(function (it) { self.later(function () { if (!self.rematch) return; it.status = it.accept ? 'yes' : 'left'; if (it.accept) self.snd('join'); self.bump(); self.rematchCheck(); }, it.at); });
  }
  rematchCheck() {
    var R = this.rematch, self = this;
    if (!R || R.list.some(function (x) { return x.status === 'wait'; })) return;
    var pool = shuffled(WORLD), lv = levelInfo(this.prof.xp).level;
    var profiles = [this.meProfile()];
    R.list.forEach(function (it, i) {
      if (it.status === 'yes') profiles.push(self.pf(it.p));
      else { var w = pool.filter(function (x) { return !self.players.some(function (q) { return q.name === x.user; }); })[i] || pool[i]; profiles.push(worldProfile(w, it.p - 1, lv)); }
    });
    var tid0 = this.g ? this.g.tid : null, md0 = this.g ? this.g.mode : null; this.later(function () { self.rematch = null; self.topicPick = tid0; self.startGame(profiles.length, 'online', profiles, md0); }, 700);
  }
  cancelRematch() { this.rematch = null; this.goHome(); }

  /* ---------- share card ---------- */
  makeShare() {
    var g = this.g, P = this.prof; if (!g) return null; var win = g.winner === 0, t = topicById(g.tid), m;
    if (g.kind === 'quiz' && g.rights[0] === g.qs.length) m = { k: 'Flawless in ' + t.name, big: g.rights[0] + ' / ' + g.qs.length, cls: 'sc-amber', c1: qCard('amber', '!'), c2: qCard('teal', 'A') };
    else if (win) m = { k: 'Won in ' + t.name, big: g.kind === 'floor' ? 'Floor duel won' : g.scores[0] + ' pts', cls: 'sc-teal', c1: qCard('teal', 'A'), c2: qCard('coral', '?') };
    else if (g.rights[0] >= 4) m = { k: t.name, big: g.rights[0] + ' right', cls: 'sc-violet', c1: qCard('violet', 'B'), c2: qCard('amber', '?') };
    else return null;
    m.tid = g.tid;
    m.sub = P.name + ', level ' + levelInfo(P.xp).level;
    m.text = m.big + ' in ' + t.name + ' on DUELBOLT. Can you beat it?';
    return m;
  }
  openShare() { this.share = this.makeShare(); if (!this.share) return; this.setState({ shareMsg: '' }); }
  closeShare() { this.share = null; this.bump(); }
  shareBg(e) { if (e && e.target === e.currentTarget) this.closeShare(); }
  openStory(st) { this.share = st; this.setState({ shareMsg: '' }); }
  storyBase(k, big, cls, c1, c2) { var P = this.prof; return { k: k, big: big, cls: cls, c1: c1, c2: c2, sub: (P.name || 'Player') + ', level ' + levelInfo(P.xp).level, text: big + ' in DUELBOLT! Know it first.' }; }
  storyLevel() { var L = this.lvUp || {}; var st = this.storyBase('Level up', 'Level ' + L.level, 'sc-violet', qCard('violet', '?'), qCard('coral', String(L.level))); st.sub = L.reward || st.sub; this.lvUp = null; this.openStory(st); }
  storyStreak() { var n = this.prof.streak.count; this.openStory(this.storyBase('Daily streak', n + '-day streak', 'sc-coral', qCard('coral', String(n)), qCard('amber', '!'))); }
  storyQuest(title) { this.openStory(this.storyBase('Quest complete', title, 'sc-teal', qCard('teal', 'A'), qCard('violet', '?'))); }
  storyLeague() { var lg = this.league(); this.openStory(this.storyBase('Season ' + this.prof.season.n, lg.n + ' league', 'sc-amber', qCard('amber', '1'), qCard('coral', '?'))); }
  storyCup() { this.openStory(this.storyBase('Saturday Quiz Cup', 'Cup champion', 'sc-amber', qCard('amber', '1'), qCard('violet', '!'))); }
  drawStory(st, cb) {
    try {
      var W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var x = cv.getContext('2d'), pal = { 'sc-coral': ['#FF7A66', '#3A1C4E'], 'sc-teal': ['#34D1BF', '#123E55'], 'sc-amber': ['#FFC447', '#4A2E1A'], 'sc-violet': ['#AC8FFF', '#2E2160'] }[st.cls] || ['#FF7A66', '#3A1C4E'];
      var bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, pal[1]); bg.addColorStop(1, '#0B1130'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
      var gl = x.createRadialGradient(W / 2, 620, 40, W / 2, 620, 620); gl.addColorStop(0, pal[0]); gl.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = 0.75; x.fillStyle = gl; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
      var CC = { coral: '#FF7A66', teal: '#34D1BF', amber: '#FFC447', violet: '#AC8FFF', wild: '#161D47' };
      var card = function (c, cx, cy, rot) {
        x.save(); x.translate(cx, cy); x.rotate(rot * Math.PI / 180);
        var w = 300, h = 426, r = 40; x.beginPath(); x.moveTo(-w / 2 + r, -h / 2); x.arcTo(w / 2, -h / 2, w / 2, h / 2, r); x.arcTo(w / 2, h / 2, -w / 2, h / 2, r); x.arcTo(-w / 2, h / 2, -w / 2, -h / 2, r); x.arcTo(-w / 2, -h / 2, w / 2, -h / 2, r); x.closePath();
        x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 50; x.shadowOffsetY = 24; x.fillStyle = CC[(c.cls.match(/c-(\w+)/) || [])[1]] || '#161D47'; x.fill(); x.shadowColor = 'transparent';
        x.fillStyle = /c-wild/.test(c.cls) ? '#FFFFFF' : '#0E1433'; x.font = '900 150px Unbounded, "Arial Black", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText(c.big || '★', 0, 10); x.restore();
      };
      card(st.c1, W / 2 - 150, 620, -14); card(st.c2, W / 2 + 150, 650, 12);
      x.textAlign = 'center'; x.textBaseline = 'alphabetic';
      x.fillStyle = 'rgba(255,255,255,.8)'; x.font = '800 44px Archivo, Arial, sans-serif'; x.fillText(String(st.k).toUpperCase(), W / 2, 1120);
      x.fillStyle = '#FFFFFF'; var fs = 128, words = String(st.big).split(' '), lines = [], cur = '';
      x.font = '900 ' + fs + 'px Unbounded, "Arial Black", sans-serif';
      words.forEach(function (wd) { var t = cur ? cur + ' ' + wd : wd; if (x.measureText(t).width > 940 && cur) { lines.push(cur); cur = wd; } else cur = t; }); lines.push(cur);
      lines.slice(0, 3).forEach(function (ln, i) { x.fillText(ln, W / 2, 1270 + i * 140); });
      x.fillStyle = 'rgba(255,255,255,.78)'; x.font = '700 40px Archivo, Arial, sans-serif'; x.fillText(st.sub, W / 2, 1300 + lines.length * 140);
      x.save(); x.font = '900 84px Unbounded, "Arial Black", sans-serif'; x.textAlign = 'left'; var lw1 = x.measureText('DUEL').width, lw2 = x.measureText('BOLT').width, bs = 84 * 1.62 / 144, bw = 80 * bs, lx = W / 2 - (lw1 + bw - 0.18 * 84 + lw2) / 2; x.fillStyle = '#FFFFFF'; x.fillText('DUEL', lx, 1760); var bx = lx + lw1 - 0.1 * 84, by = 1760 - 0.36 * 84 - 72 * bs; x.save(); x.translate(bx + 40 * bs, by + 72 * bs); x.rotate(4 * Math.PI / 180); x.translate(-40 * bs, -72 * bs); x.scale(bs, bs); x.translate(8, 8); var bp = new Path2D('M44 2 6 72h24l-10 54 40-76H36L52 2z'); x.lineJoin = 'round'; x.lineWidth = 5; x.strokeStyle = '#0E1433'; x.stroke(bp); x.fillStyle = '#FFC447'; x.fill(bp); x.restore(); x.fillStyle = '#FF7A66'; x.fillText('BOLT', lx + lw1 + bw - 0.18 * 84, 1760); x.restore();
      x.fillStyle = 'rgba(255,255,255,.7)'; x.font = '700 36px Archivo, Arial, sans-serif'; x.fillText('Trivia duels in ' + TOPICS.length + ' topics', W / 2, 1820);
      cv.toBlob(function (b) { cb(b); }, 'image/png');
    } catch (e) { cb(null); }
  }
  doShare() {
    var self = this, st = this.share;
    if (!st) return;
    this.drawStory(st, function (blob) {
      if (!blob) { self.setState({ shareMsg: "Couldn't create the image here. Take a screenshot of the card." }); return; }
      var file = null;
      try { file = new File([blob], 'duelbolt-story.png', { type: 'image/png' }); } catch (e) { }
      try {
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'DUELBOLT', text: st.text }).then(function () { self.setState({ shareMsg: 'Shared!' }); }, function () { }); return; }
      } catch (e) { }
      self.saveBlob(blob);
    });
  }
  saveBlob(blob) {
    try { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'duelbolt-story.png'; document.body.appendChild(a); a.click(); a.remove(); this.setState({ shareMsg: 'Image saved. Post it from your gallery to your Story.' }); }
    catch (e) { this.setState({ shareMsg: "Couldn't save here. Take a screenshot of the card." }); }
  }
  copyShare() { var self = this, st = this.share; if (!st) return; this.drawStory(st, function (b) { if (b) self.saveBlob(b); else self.setState({ shareMsg: "Couldn't create the image here." }); }); }

  /* ---------- Saturday Night Cup (simulated) ---------- */
  makeCup(r) {
    r = r || Math.random;
    var pool = shuffled(WORLD, r), lv = levelInfo(this.prof.xp).level, me = this.meProfile(), tables = [];
    for (var t = 0; t < 4; t++) {
      var players = t === 0 ? [me] : [];
      while (players.length < 4) { var w = pool.shift(); players.push(worldProfile(w, players.length, lv)); }
      tables.push({ id: 'ABCD'.charAt(t), players: players, wins: [0, 0, 0, 0], sc: [0, 0, 0, 0], games: 0, winner: -1 });
    }
    return { stage: 'r1', tables: tables, final: null, champion: null, game: 1, live: this.events().cupLive };
  }
  openCup() { if (!this.cup || this.cup.stage === 'done') this.cup = this.makeCup(); this.setState({ screen: 'cup' }); }
  cupBack() { if (this.cup && this.cup.stage === 'done') { this.cup = null; return this.goHome(); } if (this.state.screen === 'cup') return this.goHome(); this.setState({ screen: 'cup' }); }
  cupTable() { var C = this.cup; return C.stage === 'final' ? C.final : C.tables[0]; }
  cupPlay() {
    var C = this.cup, T = this.cupTable();
    this.chaos = false;
    this.topicPick = this.randomTopic(true); this.startGame(4, 'cup', T.players.map(function (x) { return x; }), 'classic');
  }
  simTable(T) {
    T.wins = [0, 1, 2, 3].map(function () { return 9 + Math.floor(Math.random() * 13); }); T.sc = T.wins.map(function (h) { return h * 14 + Math.floor(Math.random() * 60); }); T.games = 3;
    T.winner = this.groupWinner(T);
  }
  groupWinner(T) { var b = 0; for (var i = 1; i < 4; i++) if (T.wins[i] > T.wins[b] || (T.wins[i] === T.wins[b] && T.sc[i] > T.sc[b])) b = i; return b; }
  cupAfterGame() {
    var C = this.cup, T = this.cupTable(), w = this.g.winner;
    if (!C || !T) return;
    var g0 = this.g, HH = g0.hits || g0.rights; T.sc = T.sc || [0, 0, 0, 0]; T.games = (T.games || 0) + 1;
    for (var i0 = 0; i0 < 4; i0++) { T.wins[i0] += HH[i0] || 0; T.sc[i0] += g0.scores[i0] || 0; }
    C.game++;
    if (T.games >= 3) {
      w = this.groupWinner(T); T.winner = w;
      if (C.stage === 'r1') {
        for (var i = 1; i < 4; i++) this.simTable(C.tables[i]);
        if (w === 0) { C.stage = 'final'; C.game = 1; C.final = { id: 'F', players: C.tables.map(function (t) { return t.players[t.winner]; }), wins: [0, 0, 0, 0], sc: [0, 0, 0, 0], games: 0, winner: -1 }; }
        else C.stage = 'out';
      } else {
        C.stage = 'done'; C.champion = T.players[w];
        this.recordChampion(C.champion, w === 0);
      }
    }
  }
  recordChampion(pr, me) {
    var P = this.prof;
    if (!this.cup || !this.cup.live) { if (me) { this.toast('Practice cup won! Rewards and the Hall of Fame are for the live Saturday cup.'); this.snd('full'); } return; }
    P.hof.unshift({ dn: dayNum(this.now()), name: pr.name, me: !!me, flag: pr.flag || '', av: pr.av });
    P.hof = P.hof.slice(0, 8);
    if (me) { P.stats.cups++; P.coins += CFG.econ.cupCoins; this.addXp(CFG.econ.cupXp); this.toast('Cup champion! +' + CFG.econ.cupCoins + ' coins and +' + CFG.econ.cupXp + ' XP'); this.snd('full'); }
    this.save();
  }
  cupForfeit() {
    var C = this.cup;
    if (!C) return;
    if (C.stage === 'r1') { for (var i = 1; i < 4; i++) this.simTable(C.tables[i]); C.stage = 'out'; }
    else if (C.stage === 'final') { this.simTable(C.final); if (C.final.winner === 0) { C.final.winner = 1; } C.stage = 'done'; C.champion = C.final.players[C.final.winner]; this.recordChampion(C.champion, false); }
    this.toast('You left the match. Knocked out of the cup.');
  }
  cupWatch() {
    var C = this.cup;
    if (!C || C.stage !== 'out') return;
    C.final = { id: 'F', players: C.tables.map(function (t) { return t.players[t.winner]; }), wins: [0, 0, 0, 0], sc: [0, 0, 0, 0], games: 0, winner: -1 };
    this.simTable(C.final);
    C.stage = 'done'; C.champion = C.final.players[C.final.winner];
    this.recordChampion(C.champion, false);
    this.bump();
  }
  cupContinue() {
    var C = this.cup;
    if (C && (C.stage === 'r1' || C.stage === 'final') && this.cupTable().winner < 0) return this.cupPlay();
    this.clearTimers(); this.gid++; this.g = null; this.result = null;
    this.setState({ screen: 'cup' });
  }

  /* ---------- hub actions ---------- */
  claimQuest(q) {
    var def = QUEST_POOL.filter(function (x) { return x.id === q.id; })[0];
    if (!def || q.claimed || q.progress < def.goal) return;
    q.claimed = true; this.prof.coins += def.r; this.addXp(CFG.econ.questXp); this.save(); this.sfx('reward'); this.toast('+' + def.r + ' coins and +' + CFG.econ.questXp + ' XP'); this.checkLevelUp();
  }
  checkLevelUp() { this.bump(); }
  claimStreak(ms) { var S = this.prof.streak; if (S.count < ms.day || S.claimed.indexOf(ms.day) >= 0) return; S.claimed.push(ms.day); var l = this.grant(ms.r); this.save(); this.sfx('reward'); this.toast('Streak reward: ' + l); }
  claimTier(i) {
    var Sx = this.prof.season, tier = Math.floor(Sx.xp / PASS_STEP);
    if (i >= tier || Sx.claimed.indexOf(i) >= 0) return;
    Sx.claimed.push(i); var l = this.grant(PASS_FREE[i]); this.save(); this.sfx('promote'); this.toast('Season reward: ' + l);
  }
  closeShopPv() { this.setState({ shopPv: null }); }
  shopAct(kind, it) {
    var P = this.prof, owned = P.owned[kind].indexOf(it.id) >= 0;
    if (owned) { if (kind !== 'emote') { P.eq[kind] = it.id; this.save(); this.sfx('equip'); this.toast('Equipped: ' + it.name); } return; }
    if (it.price == null || it.locked) return;
    if (P.coins < it.price) { this.toast('Not enough coins yet. Finish quests to earn more.'); return; }
    P.coins -= it.price; P.owned[kind].push(it.id); if (kind !== 'emote') P.eq[kind] = it.id;
    this.save(); this.sfx('buy'); this.toast('Unlocked: ' + (it.name || it.t));
  }
  claimHoliday(id) {
    var P = this.prof;
    if (P.owned.table.indexOf(id) < 0) P.owned.table.push(id);
    P.eq.table = id; this.save(); this.snd('coin'); this.toast('Equipped: ' + itemOf('table', id).name);
  }
  editProfile() { var P = this.prof; this.setState({ ob: { open: true, edit: true, name: P.name, look: Object.assign({}, P.look), cc: P.cc } }); }
  obLook(patch) { var o = this.state.ob; this.setState({ ob: Object.assign({}, o, { look: Object.assign({}, o.look, patch) }) }); }
  usernameError(nm) {
    var P = this.prof;
    if (!/^[A-Za-z0-9_.]{3,16}$/.test(nm)) return 'Use 3–16 letters, numbers, _ or .';
    if (nameBlocked(nm)) return 'Please pick another name. This one is not allowed.';
    if (P.created && nm === P.name) return '';
    var taken = WORLD.some(function (w) { return w.user.toLowerCase() === nm.toLowerCase(); }) || SLO_NAMES.concat(FRIEND_NAMES).some(function (x) { return x.toLowerCase() === nm.toLowerCase(); }) || PERSONAS.some(function (x) { return x.name.toLowerCase() === nm.toLowerCase(); });
    return taken ? 'That username is taken.' : '';
  }
  renameDaysLeft() { var P = this.prof; if (!P.created || !P.renamedAt) return 0; return Math.max(0, Math.ceil((P.renamedAt + 30 * 864e5 - this.now()) / 864e5)); }
  saveProfile() {
    var wasNew = !this.prof.created;
    this.afterSave = wasNew;
    var o = this.state.ob, P = this.prof, nm = this.obNm || String(o.name || '').trim().slice(0, 16) || randomNick();
    var locked = this.renameDaysLeft() > 0 && nm !== P.name;
    if (locked) nm = P.name;
    var err = this.usernameError(nm);
    if (err) { this.setState({ ob: Object.assign({}, o, { err: err }) }); this.snd('bad'); return; }
    if (!this.preview && this.netOn && !this.obNm) { var self = this; if (this.obBusy) return; this.obBusy = true;
      net.saveProfile(nm, Object.assign({}, o.look), o.cc).then(function (v) { self.obBusy = false;
        if (v !== 'ok') { self.setState({ ob: Object.assign({}, self.state.ob, { err: self.nameMsg(v) || 'Something went wrong. Try again.' }) }); self.snd('bad'); return; }
        self.srvName = nm; self.obNm = nm; self.saveProfile(); self.obNm = ''; }, function (e) { self.obBusy = false; self.netFail(e); });
      return; }
    if (P.created && nm !== P.name) P.renamedAt = this.now();
    P.name = nm; P.look = Object.assign({}, o.look); P.av = o.look.bg; P.cc = o.cc;
    var first = !P.created;
    P.created = true; this.save();
    var moreTopics = first || this.afterTutEdit || this.startEditing; this.afterTutEdit = false;
    this.setState({ ob: Object.assign({}, o, { open: false }), interests: moreTopics ? (P.favs || []).slice() : this.state.interests, start: this.startEditing && !P.tutDone ? true : this.state.start });
    if (this.startEditing) { this.startEditing = false; this.setState({ interests: null }); }
    else if (moreTopics) this.toast('Saved. Now pick the topics you like.');
  }
  copyInvite() {
    this.sfx('copy'); var self = this, text = 'Join me in DUELBOLT! Use my invite code ' + this.prof.invite.code + ' and we both get 250 coins.';
    var done = function (ok) { self.setState({ inviteCopied: ok ? 'ok' : 'fail' }); self.later(function () { self.setState({ inviteCopied: '' }); }, 2600); };
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); }); else done(false); } catch (e) { done(false); }
  }
  simInvite() {
    var P = this.prof;
    if (P.invite.joined) return;
    P.invite.joined = true; P.coins += 250; this.save(); this.snd('full'); this.sfx('coins'); this.toast('Simulated: a friend joined. +250 coins for both of you!');
  }

  /* ---------- rules, exit, room ---------- */
  openRules() { this.setState({ rules: true, emoteOpen: false }); }
  closeRules() { var self = this; this.setState({ rules: false }, function () { self.scheduleAI(); }); }
  rulesBg(e) { if (e && e.target === e.currentTarget) this.closeRules(); }
  askExit() { this.setState({ exit: true, emoteOpen: false }); }
  cancelExit() { this.setState({ exit: false }); }
  exitBg(e) { if (e && e.target === e.currentTarget) this.cancelExit(); }
  doExit() {
    if (this.source === 'tutorial') return this.finishTutorial();
    var g = this.g, live = g && g.winner < 0 && !this.result;
    if (live && this.source === 'online') { var P = this.prof; P.season.lp = Math.max(0, (P.season.lp || 0) - CFG.rules.exitLp); P.stats.games++; this.save(); this.toast(CFG.rules.exitLp ? 'Left early. Counted as a loss (−' + CFG.rules.exitLp + ' season points).' : 'Left early. Counted as a loss, no season points.'); }
    if (live && this.source === 'cup') this.cupForfeit();
    this.stopTune();
    if (this.source === 'cup') { this.clearTimers(); this.gid++; this.g = null; this.result = null; this.setState({ screen: 'cup', exit: false }); return; } this.goHome(); }
  openRoom() { var r = Object.assign({}, this.state.room, { copied: '', joinMsg: '', k: this.state.room.k + 1 }); this.setState({ screen: 'room', room: r }); }
  setRoom(patch) { this.setState({ room: Object.assign({}, this.state.room, patch) }); }
  roomHostTab() { this.setRoom({ tab: 'host' }); }
  roomJoinTab() { this.setRoom({ tab: 'join', joinMsg: '' }); }
  newCode() { this.snd('deal'); this.setRoom({ code: this.makeCode(), copied: '', k: this.state.room.k + 1 }); }
  copyRoom() {
    this.sfx('copy'); var self = this, text = 'Join my DUELBOLT room! Code: ' + this.state.room.code;
    var done = function (ok) { self.setRoom({ copied: ok ? 'ok' : 'fail' }); self.later(function () { self.setRoom({ copied: '' }); }, 2600); };
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); }); else done(false); } catch (e) { done(false); }
  }
  onCode(e) { var v = String(e && e.target ? e.target.value : '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 7); this.setRoom({ joinCode: v, joinMsg: '' }); }
  codeKey(e) { if (e && (e.key === 'Enter' || e.keyCode === 13)) { if (e.preventDefault) e.preventDefault(); this.tryJoin(); } }
  tryJoin(e) {
    if (e && e.preventDefault) e.preventDefault();
    var raw = this.state.room.joinCode; try { var ce = document.getElementById('tw-code'); if (ce && ce.value) raw = ce.value; } catch (x) { }
    var c = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    this.setRoom({ joinMsg: c.length < 6 ? 'Enter the full six-character code, e.g. K7Q-2MX.' : "Can't join: this prototype isn't connected to a server, so the room can't be found." });
  }

  /* ---------- view ---------- */
  renderVals() {
    if (this.au) this.syncMusic();
    var S = this.state, g = this.g, self = this, m = this.motionOn(), now = this.now(), P = this.prof;
    var V = {}, xm = S.mode === 'extreme', EV = this.events(), lg = this.league(), li = levelInfo(P.xp);
    var mp = this.meProfile();
    var gT = g ? topicById(g.tid) : null, gAct = g && S.screen === 'game' ? (g.kind === 'quiz' && g.phase === 'reveal' ? (g.last[0] > 0 ? 'teal' : 'coral') : HUE_CC[gT.hue]) : 'coral';
    V.rootCls = 'tw on-' + S.screen + (m ? '' : ' no-motion') + ' act-' + gAct + '' + (xm ? ' xm' : '') +
      ' bk-' + P.eq.back + ' tb-' + P.eq.table + (this.isLight() ? ' light' : '') + (S.cb ? ' cb' : '') + (this.slowmo ? ' slowmo' : '') + (this.chaos && S.screen === 'game' ? ' chaos' : '');
    V.partCls = 'snow ' + (TABLE_PARTS[P.eq.table] || ''); V.snow = !!TABLE_PARTS[P.eq.table] && m; V.snowFlakes = V.snow ? SNOW : [];
    V.isHub = S.screen === 'hub'; V.isGame = S.screen === 'game' && !!g; V.isRoom = S.screen === 'room'; V.isLobby = S.screen === 'lobby' && !!this.lobby; V.isCup = S.screen === 'cup' && !!this.cup;
    V.isExtreme = xm; V.isClassic = !xm;
    V.soundOn = !!S.sound; V.audioAny = !!(S.sound || S.music); V.soundD = V.audioAny ? IC.soundOn : IC.soundOff;
    V.soundText = V.audioAny ? 'Mute sound and music' : 'Turn sound and music on'; V.soundShort = V.audioAny ? 'Sound on' : 'Muted'; V.audioPressed = V.audioAny ? 'true' : 'false';
    V.motionOnFlag = m; V.hapticsOn = !!S.haptics;
    V.soundTogCls = 'tog' + (V.audioAny ? ' on' : ''); V.soundBtnCls = 'ibtn' + (V.audioAny ? '' : ' off');
    this.H.forEach(function (k) { V[k] = self[k]; });
    V.openLobby = function () { self.openLobby(false); };

    // me
    V.me = { name: mp.name, initial: mp.initial, avCls: mp.av, flag: mp.flag, country: mp.country, level: li.level, xpPct: li.pct, xpLabel: li.into + ' / ' + li.need + ' XP to level ' + (li.level + 1),
      coins: fmtNum(P.coins), streak: P.streak.count, leagueName: lg.n, aria: mp.name + ', level ' + li.level + '. Open profile', streakAria: P.streak.count + '-day streak. Open quests', coinsAria: P.coins + ' coins. Open shop' };

    // nav
    var qClaim = P.quests.list.some(function (q) { var d = QUEST_POOL.filter(function (x) { return x.id === q.id; })[0]; return d && !q.claimed && q.progress >= d.goal; });
    var mkTab = function (t) { var on = S.tab === t[0] || (t[0] === 'play' && (S.tab === 'quests' || S.tab === 'shop')); return { id: t[0], label: t[1], d: t[2], cls: 'nav-b' + (on ? ' on' : ''), current: on ? 'page' : 'false', dot: t[0] === 'play' && qClaim, go: function () { self.goTab(t[0]); } }; };
    V.tabsL = [['play', 'Home', NAV_IC.home], ['topics', 'Topics', NAV_IC.topics]].map(mkTab);
    V.tabsR = [['ranks', 'Ranks', NAV_IC.ranks], ['profile', 'Profile', NAV_IC.profile]].map(mkTab);
    V.tabs = V.tabsL.concat(V.tabsR);
    V.tabTopics = S.tab === 'topics' && !S.topic; V.tabPlay = S.tab === 'play'; V.tabQuests = S.tab === 'quests'; V.tabRanks = S.tab === 'ranks'; V.tabShop = S.tab === 'shop'; V.tabProfile = S.tab === 'profile';

    // play tab
    V.mClassicCls = 'mode' + (xm ? '' : ' on'); V.mExtremeCls = 'mode xmode' + (xm ? ' on' : '');
    V.homeCards = [{ pos: 'd1', c: qCard('coral', '?') }, { pos: 'd2', c: qCard('amber', 'B') }, { pos: 'd3', c: qCard('teal', 'A') }, { pos: 'd4', c: qCard('violet', '?') }];
    var evs = [];
    var toFri = (5 - EV.dow + 7) % 7 || 7;
    evs.push({ cls: 'ev ev-chaos' + (EV.chaosLive ? ' live' : ''), live: EV.chaosLive, kicker: 'Weekend', title: 'Speed Weekend', sub: CFG.events.chaosTimer + ' seconds a question, double XP', cta: EV.chaosLive ? 'Play now' : 'Back on Friday', go: function () { if (EV.chaosLive) self.openLobby(true); else self.toast('Speed Weekend runs Friday to Sunday.'); } });
    evs.push({ cls: 'ev ev-cup' + (EV.cupLive ? ' live' : ''), live: EV.cupLive, kicker: 'Sat 20:00', title: 'Saturday Quiz Cup', sub: 'Four at a table. Win ' + CFG.econ.cupCoins + ' coins.', cta: EV.cupLive ? 'Enter the cup' : 'Practice the cup', go: function () { self.openCup(); } });
    evs.push({ cls: 'ev ev-season ' + lg.cls, live: false, kicker: 'Season ' + P.season.n, title: lg.n + ' league', sub: this.seasonDaysLeft() + ' days left', cta: 'View ranks', go: function () { self.goTab('ranks'); } });
    if (EV.holiday === 'winter') evs.unshift({ cls: 'ev ev-winter live', live: true, kicker: 'December', title: 'Winter theme', sub: 'A free snowy theme all month', cta: P.owned.table.indexOf('winter') >= 0 ? (P.eq.table === 'winter' ? 'Equipped' : 'Equip') : 'Claim free theme', go: function () { self.claimHoliday('winter'); } });
    if (EV.holiday === 'summer') evs.unshift({ cls: 'ev ev-summer live', live: true, kicker: 'June', title: 'Summer theme', sub: 'A free sunny theme all month', cta: P.owned.table.indexOf('summer') >= 0 ? 'Equip' : 'Claim free theme', go: function () { self.claimHoliday('summer'); } });
    if (EV.holiday === 'valentine') evs.unshift({ cls: 'ev ev-valentine live', live: true, kicker: 'Valentine’s week', title: 'Play for Two', sub: 'Duels with a friend give double XP', cta: 'Challenge a friend', go: function () { self.openChallenge(); } });
    V.events = evs;
    // topics on the Play tab
    var liveT = this.liveTopics(), tod = this.topicOfDay(), favs = P.favs || [], spons = CFG.topics.sponsor || {};
    var tView = function (t) { var xp = (P.tx || {})[t.id] || 0, lv = tLvl(xp), lo = Math.pow(lv - 1, 2) * 40, hi = Math.pow(lv, 2) * 40, cc = tColor(t.id);
      return { id: t.id, name: t.name, d: TOPIC_ICON[t.ic], cls: 'tcard tc-' + cc + (t.id === tod ? ' tod' : ''), lvl: 'Lv ' + lv, pct: Math.round(100 * (xp - lo) / (hi - lo)), audio: !!t.audio, tod: t.id === tod, fav: favs.indexOf(t.id) >= 0, sponsored: !!(spons[t.id] && spons[t.id].name), sponsor: spons[t.id] && spons[t.id].name ? 'Sponsored by ' + spons[t.id].name : '', open: function () { self.openTopic(t.id); } }; };
    var ordered = liveT.slice().sort(function (a, b) { var fa = favs.indexOf(a.id) >= 0 ? 0 : 1, fb = favs.indexOf(b.id) >= 0 ? 0 : 1; if (a.id === tod) return -1; if (b.id === tod) return 1; return fa - fb; });
    V.topics = ordered.slice(0, S.allTopics ? 99 : 8).map(tView); V.topicsMore = ordered.length > 8; V.topicsMoreLabel = S.allTopics ? 'Show fewer' : 'All ' + ordered.length + ' topics';
    // home: followed topics + quest card
    var qDone = P.quests.list.filter(function (q) { var d = QUEST_POOL.filter(function (x) { return x.id === q.id; })[0]; return d && q.progress >= d.goal; }).length;
    V.events.unshift({ cls: 'ev ev-quests' + (qClaim ? ' live' : ''), live: qClaim, kicker: 'Daily quests', title: qDone + ' of 3 done', sub: (P.streak.count ? P.streak.count + '-day streak' : 'Play today to start a streak'), cta: qClaim ? 'Claim rewards' : 'Open quests', go: function () { self.goTab('quests'); } });
    // topics tab
    var tq = String(S.tq || '').trim().toLowerCase(), cats = [], card = function (t) { var v = tView(t); v.illu = illuView(t.id); v.count = v.lvl; v.cls = 'tbig tc-' + tColor(t.id) + (t.id === tod ? ' tod' : '') + (Math.max.apply(null, t.name.split(/\s+/).map(function (w) { return w.length; })) >= 10 ? ' long' : t.name.length > 18 ? ' long' : ''); return v; };
    var hid = this.heroId(), ht = topicById(hid), hv = tView(ht);
    V.hero = { name: ht.name, illu: illuView(hid), cls: 'hero tc-' + tColor(hid), tod: hid === tod, kicker: P.lastT === hid ? 'Play again' + (hid === tod ? ', ×' + CFG.econ.topicDayMult + ' XP today' : '') : hid === tod ? 'Topic of the day, ×' + CFG.econ.topicDayMult + ' XP' : 'Start here', sub: ht.audio ? 'Name the tune, ' + CFG.rules.audioSec + ' s each' : P.lastT === hid && P.lastMode === 'extreme' ? 'Floor duel, ' + CFG.rules.floorSec + '\u00a0s clock' : CFG.rules.rounds + ' questions', pct: hv.pct };
    V.homeTopics = ordered.filter(function (t) { return (favs.indexOf(t.id) >= 0 || t.id === tod) && t.id !== hid; }).slice(0, 8).map(card);
    var NEW_IDS = ['flags', 'rivers', 'islands', 'mountains', 'usstates', 'landmarks', 'chemistry', 'physics', 'dinosaurs', 'weather', 'math', 'oceans', 'birds', 'plants', 'pets', 'tennis', 'basketball', 'f1', 'winter', 'cycling', 'animated', 'heroes', 'sitcoms', 'rock', 'hiphop', 'eurovision', 'instruments', 'egypt', 'rome', 'ww2', 'explorers', 'coffee', 'cars', 'fashion', 'desserts', 'myth', 'architecture', 'boardgames', 'chess', 'internet']; NEW_IDS = NEW_IDS.concat(TOPICS.filter(function (t) { return t.custom; }).map(function (t) { return t.id; }));
    var hcard = function (t) { var v = card(t); v.isNew = NEW_IDS.indexOf(t.id) >= 0 && !v.tod; return v; }, dn0 = dayNum(this.now());
    var rot = function (arr, k) { return arr.length ? arr.slice(k % arr.length).concat(arr.slice(0, k % arr.length)) : arr; };
    var row = function (title, sub, list, more, add) { return { title: title, sub: sub || '', hasSub: false, items: list.map(hcard), hasMore: !!more, more: more || null, addTile: !!add }; };
    var mineT = ordered.filter(function (t) { return (favs.indexOf(t.id) >= 0 || t.id === tod) && t.id !== hid; });
    var popT = liveT.slice().sort(function (a, b) { return topicPlays(b.id) - topicPlays(a.id); }).slice(0, 12);
    var lastTopic = P.lastT ? topicById(P.lastT) : null, sameCat = lastTopic ? liveT.filter(function (t) { return t.cat === lastTopic.cat && t.id !== lastTopic.id && favs.indexOf(t.id) < 0; }) : [];
    var newT = rot(liveT.filter(function (t) { return NEW_IDS.indexOf(t.id) >= 0; }), dn0 * 3).slice(0, 12);
    V.homeRowsA = [row('Your topics', '', mineT.slice(0, 8), null, true)];
    // Daily Duel: the same questions for everyone today
    var DI = this.dailyInfo(), PD = P.daily && DI && P.daily.key === DI.key ? P.daily : null, mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], dnow = new Date(this.now());
    V.hasDaily = !!DI;
    if (DI) { var dstreak = PD ? PD.streak : (P.daily && P.daily.key === (function (t) { var d = new Date(t - 864e5); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); })(this.now()) ? P.daily.streak : 0);
      V.daily = { cls: 'daily tc-' + tColor(DI.tid) + (PD ? ' done' : ''), illu: illuView(DI.tid), kicker: 'Daily Duel', topic: DI.topic, done: !!PD, todo: !PD,
        title: PD ? '#' + PD.rank.toLocaleString('en-US') + ' of ' + DI.total.toLocaleString('en-US') : DI.topic,
        sub: PD ? PD.hits + ' right in ' + DI.topic + (PD.won ? '. You beat ' + DI.rival.user + '.' : '. ' + DI.rival.user + ' won.') : 'Same ' + DI.pack.length + ' questions for everyone today. ' + DI.rival.user + ' got ' + DI.gs.h + ' right.',
        meta: (PD ? 'New questions in ' : 'Ends in ') + DI.leftLabel, players: DI.total.toLocaleString('en-US') + ' playing today', streak: dstreak > 0 ? dstreak + '-day streak' : '', hasStreak: dstreak > 0, cta: 'Play today’s duel' }; }
    // Playing now: friends first, then players in your topics (simulated until the server exists)
    var hourK = Math.floor(this.now() / 6e5), favL = (favs.length ? favs : liveT.map(function (t) { return t.id; })).filter(function (id) { return topicById(id) && !topicById(id).audio; }), seenN = {}, liveL = [];
    (P.friends || []).forEach(function (f) { if (self.isOnline(f.name)) liveL.push({ user: f.name, cc: f.cc || 'XX', friend: true }); });
    WORLD.forEach(function (w) { if ((hashStr(w.user + '|' + hourK) % 3) === 0) liveL.push({ user: w.user, cc: w.cc, friend: false }); });
    V.liveNow = liveL.filter(function (x) { if (seenN[x.user]) return false; seenN[x.user] = 1; return true; }).slice(0, 10).map(function (x) { var hh = hashStr(x.user + '|' + hourK), tid = favL.length ? favL[hh % favL.length] : hid, tt = topicById(tid), lk = lookFromSeed(x.user), qn = 1 + (hh >>> 3) % 7;
      return { name: x.user, look: lk, avCls: AVS[lk.bg], flag: FLAGS[x.cc] || '', hasFlag: !!FLAGS[x.cc], cls: 'lv-i' + (x.friend ? ' fr' : ''), tag: x.friend ? 'Friend' : '', isFriend: x.friend, topic: tt ? tt.name : '', status: (hh >>> 5) % 3 === 0 ? 'Just finished, ' + (3 + (hh >>> 7) % 5) + ' right' : 'Question ' + qn + ' of 7', go: function () { self.challengeFriend({ name: x.user, cc: x.cc }, tid); } }; });
    V.hasLive = V.liveNow.length > 0;

    var pickIds = (CFG.topics.picks && CFG.topics.picks.length ? CFG.topics.picks : EDITOR_PICKS).concat(TOPICS.filter(function (t) { return t.custom; }).map(function (t) { return t.id; }));
    var picksT = rot(liveT.filter(function (t) { return pickIds.indexOf(t.id) >= 0 && favs.indexOf(t.id) < 0 && t.id !== hid; }), dn0 * 2).slice(0, 6);
    var usedR = {}; usedR[hid] = 1; mineT.slice(0, 8).forEach(function (t) { usedR[t.id] = 1; });
    var fresh = function (list, k) { var out = list.filter(function (t) { return !usedR[t.id]; }).slice(0, k); out.forEach(function (t) { usedR[t.id] = 1; }); return out; };
    var trendT = fresh(rot(popT, Math.floor(dn0 / 7)), 8), becT = lastTopic ? fresh(sameCat, 8) : [], newR = fresh(newT, 8), pickR = fresh(picksT.concat(rot(liveT, dn0)), 6);
    V.homeRowsB = [];
    if (trendT.length) V.homeRowsB.push(row('Trending this week', 'Most played by everyone right now', trendT, this.goTopics));
    if (becT.length >= 2) V.homeRowsB.push(row('Because you played ' + lastTopic.name, 'More from ' + lastTopic.cat, becT, this.goTopics));
    if (newR.length) V.homeRowsB.push(row('New in DUELBOLT', '', newR, this.goTopics));
    if (pickR.length) V.homeRowsB.push(row('Editor’s picks', 'Chosen by the DUELBOLT team, new every day', pickR, this.goTopics));
    // one spotlight instead of a wall of cards: live event > claimable quests > Floor duel intro > next event
    var live1 = evs.filter(function (e) { return e.live && !/ev-season|ev-quests/.test(e.cls); })[0], qEv = evs.filter(function (e) { return /ev-quests/.test(e.cls); })[0];
    var floorNew = !((P.stats && P.stats.floor) || 0) && !((P.tx && Object.keys(P.tx).length === 0));
    var floorEv = { cls: 'ev ev-floor', live: false, kicker: 'Try this', title: 'Floor duel', sub: 'Each player has a ' + CFG.rules.floorSec + '-second clock. A right answer passes the turn. First clock to zero loses.', cta: 'Play Floor duel', go: function () { self.setState({ mode: 'extreme' }); self.openLobby(false, self.heroId()); } };
    var next1 = evs.filter(function (e) { return /ev-cup|ev-chaos/.test(e.cls); })[0];
    V.spot = live1 || (qEv && qEv.live ? qEv : null) || (floorNew ? floorEv : null) || next1 || qEv; V.hasSpot = !!V.spot;
    // challenges (async, simulated until the server exists)
    var CH = (P.ch || []).filter(function (c) { return topicById(c.tid); }).slice(0, 4);
    V.chItems = CH.map(function (c) { var tn = topicById(c.tid).name, w = WORLD.filter(function (x) { return x.user === c.friend; })[0], lk = lookFromSeed(c.friend);
      var o = { name: c.friend, look: lk, avCls: AVS[lk.bg] || AVS[1], flag: FLAGS[c.cc] || '', hasFlag: !!FLAGS[c.cc], topic: tn, cls: 'chi ch-' + c.state + (c.res ? ' r-' + c.res : ''), go: null, label: '', sub: '', hasGo: false, hasX: c.state === 'done', x: function () { self.chDismiss(c); } };
      if (c.state === 'play') { o.sub = c.dir === 'in' ? 'Challenged you in ' + tn : 'Your turn in ' + tn; o.label = 'Play'; o.hasGo = true; o.go = function () { self.playChallenge(c); }; o.cls += ' turn'; }
      else if (c.state === 'wait') { o.sub = (c.link ? 'Link sent, ' : 'Waiting for them, ') + 'you got ' + c.me.h + ' right'; }
      else { o.sub = (c.res === 'won' ? 'You won ' : c.res === 'lost' ? 'They won ' : 'Draw ') + c.me.h + ' : ' + c.them.h + ' in ' + tn; o.label = 'Rematch'; o.hasGo = true; o.go = function () { self.chRematch(c); }; }
      return o; });
    V.hasCh = V.chItems.length > 0; V.chTurn = CH.filter(function (c) { return c.state === 'play'; }).length; V.chTitle = V.chTurn ? 'Your turn' : 'Challenges';
    V.homeTopicsN = V.homeTopics.length;
    var pk = function (t) { var v = tView(t); v.illu = illuView(t.id); v.cls = 'pk-row tc-' + tColor(t.id); v.go = function () { self.pickTopic(t.id); }; return v; };
    V.showPicker = !!S.picker && S.screen === 'hub'; V.pickRandCls = 'pk-row pk-rand' + (S.pickSpin ? ' spinning' : '');
    V.pickMine = ordered.filter(function (t) { return favs.indexOf(t.id) >= 0 || t.id === tod; }).slice(0, 10).map(pk);
    V.pickPop = this.popularIds().filter(function (id) { return favs.indexOf(id) < 0 && id !== tod; }).slice(0, 4).map(topicById).map(pk); V.hasPickPop = V.pickPop.length > 0;
    if (!tq) cats.push({ name: 'Popular', sub: '', count: 6, items: this.popularIds().map(topicById).map(card), play: function () { self.playCategory('Popular'); } });
    liveT.forEach(function (t) { if (tq && (t.name + ' ' + t.cat).toLowerCase().indexOf(tq) < 0) return; var c = cats.filter(function (x) { return x.name === t.cat; })[0]; if (!c) cats.push(c = { name: t.cat, sub: '', count: 0, items: [], play: function () { self.playCategory(t.cat); } }); c.items.push(card(t)); c.count++; });
    V.tcats = cats; V.tq = S.tq || ''; V.hasTq = !!S.tq; V.noTopicHits = !cats.length; V.topicTotal = liveT.length;
    var TR = this.tours(); V.isTopicsList = S.topicsTab !== 'tours'; V.isTours = S.topicsTab === 'tours';
    V.topicsTabs = [['topics', 'Topics', 'tabTopicsList'], ['tours', 'Tournaments (' + TR.length + ')', 'tabTours']].map(function (x) { return { label: x[1], on: S.topicsTab === x[0] || (x[0] === 'topics' && S.topicsTab !== 'tours'), cls: 'seg-b' + ((S.topicsTab === x[0] || (x[0] === 'topics' && S.topicsTab !== 'tours')) ? ' on' : ''), go: self[x[2]] }; });
    V.tours = TR.map(function (T) { var t = topicById(T.tid); return { name: T.name, illu: illuView(T.tid), cls: 'tour tc-' + tColor(t.id), ends: 'Ends in ' + fmtLeft(T.ends), players: '', prize: T.prize + ' coins for the top 10', best: T.best ? 'Your best: ' + T.best + ' (#' + fmtNum(T.rank) + ')' : 'Not played yet', hasBest: !!T.best, play: function () { self.playTour(T); } }; });
    // interests (first launch)
    V.hasInterests = !!S.interests && S.screen === 'hub' && !S.ob.open; var II = S.interests || [];
    V.intN = II.length; V.intCant = II.length < 1; V.intLabel = II.length < 1 ? 'Pick at least one' : 'Follow ' + II.length + (II.length === 1 ? ' topic' : ' topics');
    V.interestTiles = liveT.map(function (t) { var on = II.indexOf(t.id) >= 0; return { name: t.name, cat: t.cat, illu: illuView(t.id), on: on, cls: 'itile tc-' + tColor(t.id) + (on ? ' on' : ''), pick: function () { self.toggleInterest(t.id); } }; });
    var tsT = S.topic ? topicById(S.topic) : null; V.hasTopic = !!tsT && S.screen === 'hub';
    if (tsT) { var tv = tView(tsT); V.ts = Object.assign(tv, { cat: tsT.cat, desc: tsT.cat, playTitle: tsT.audio ? 'Play' : 'Play Duel', playSub: tsT.audio ? 'Hear a tune, name it. ' + CFG.rules.audioSec + ' s each.' : Math.min(CFG.rules.rounds, bankFor(CFG, tsT.id).length) + ' questions, most right answers wins', floorSub: 'Each player has a ' + CFG.rules.floorSec + '\u00a0s clock', canFloor: !tsT.audio, best: P.best && P.best[tsT.id] ? 'Best ' + P.best[tsT.id] : 'Not played yet', count: bankFor(CFG, tsT.id).length + ' questions', xp: fmtNum((P.tx || {})[tsT.id] || 0) + ' XP', favLabel: tv.fav ? 'Following' : 'Follow topic', favCls: 'btn btn-s btn-sm' + (tv.fav ? ' on' : ''), todNote: tv.tod ? 'Topic of the day, ×' + CFG.econ.topicDayMult + ' XP' : '' }); }
    else V.ts = {};
    if (tsT) {
      var doneN = ((P.done || {})[tsT.id] || []).length, totalN = bankFor(CFG, tsT.id).length;
      V.ts.illu = illuView(tsT.id); V.ts.bigCls = 'tp-art tc-' + tColor(tsT.id); V.ts.followers = fmtNum(topicFollowers(tsT.id) + (V.ts.fav ? 1 : 0)); V.ts.qcount = fmtNum(totalN); V.ts.lvlN = tLvl((P.tx || {})[tsT.id]);
      V.ts.donePct = totalN ? Math.round(100 * doneN / totalN) : 0; V.ts.doneLabel = doneN + ' of ' + totalN + ' questions done';
      var dNow = new Date(now), mIdx = dNow.getFullYear() * 12 + dNow.getMonth(), MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], per = S.tPeriod;
      var endM = new Date(dNow.getFullYear(), dNow.getMonth() + 1, 1);
      V.tr = { title: per === 'all' ? 'ALL TIME' : per === 'prev' ? MN[(mIdx - 1) % 12].toUpperCase() : MN[mIdx % 12].toUpperCase(), left: per === 'month' ? 'Time left ' + fmtLeft(endM - now) : per === 'prev' ? 'Final standings' : 'Since launch',
        prevLabel: per === 'all' ? MN[mIdx % 12] : per === 'prev' ? '' : MN[(mIdx - 1) % 12], hasPrev: per !== 'prev', nextLabel: per === 'prev' ? MN[mIdx % 12] : per === 'month' ? 'All time' : '', hasNext: per !== 'all',
        tabs: [['following', 'Following'], ['country', CC_NAME[P.cc] || 'Country'], ['global', 'Global']].map(function (x) { return { label: x[1], on: S.tBoard === x[0], cls: 'seg-b' + (S.tBoard === x[0] ? ' on' : ''), go: function () { if (S.tBoard !== x[0]) self.load('tboard', 450); self.setState({ tBoard: x[0] }); } }; }) };
      var rr = TW.rng(hashStr(tsT.id + S.tBoard + per) % 99999 + 1), rows = [], base = per === 'all' ? 60000 : 24000;
      var pool = S.tBoard === 'following' ? (P.friends.length ? P.friends.map(function (f) { return { user: f.name, cc: f.cc }; }) : FRIEND_NAMES.map(function (n) { return { user: n, cc: 'SI' }; })) : S.tBoard === 'country' ? SLO_NAMES.map(function (n) { return { user: n, cc: P.cc }; }) : WORLD;
      pool.slice(0, 14).forEach(function (w) { rows.push({ name: w.user, cc: w.cc, xp: Math.round(base * Math.pow(rr(), 2.2)) }); });
      var mineXp = per === 'all' ? (P.tx || {})[tsT.id] || 0 : per === 'prev' ? (P.txm || {})[(mIdx - 1) + ':' + tsT.id] || 0 : (P.txm || {})[mIdx + ':' + tsT.id] || 0;
      rows.push({ name: P.name, cc: P.cc, xp: mineXp, me: true }); rows.sort(function (a, b) { return b.xp - a.xp; });
      V.trows = rows.slice(0, 10).map(function (x, i) { return { rank: i + 1, name: x.name + (x.me ? ' (you)' : ''), look: x.me ? P.look : lookFromSeed(x.name), avCls: AVS[(x.me ? P.look : lookFromSeed(x.name)).bg], flag: FLAGS[x.cc] || FLAGS.XX, xp: x.xp >= 10000 ? (x.xp / 1000).toFixed(1) + 'K' : fmtNum(x.xp), cls: 'brow' + (x.me ? ' me' : '') + (i < 3 ? ' top' + (i + 1) : '') }; });
      var myI = rows.findIndex(function (x) { return x.me; }); V.trMine = myI >= 10; V.trMy = { rank: myI + 1, xp: fmtNum(mineXp) };
      V.challengeList = P.friends.concat(P.recent.filter(function (r) { return !P.friends.some(function (f) { return f.name === r.name; }); }).slice(0, 4)).slice(0, 8).map(function (f) { var on = self.isOnline(f.name); return { name: f.name, flag: FLAGS[f.cc] || FLAGS.XX, avCls: AVS[lookFromSeed(f.name).bg], look: lookFromSeed(f.name), status: on ? 'Online' : 'Plays later', stCls: 'fr-st' + (on ? ' on' : ''), go: function () { self.challengeFriend(f); } }; });
      V.hasChallengeList = V.challengeList.length > 0; V.noChallengeList = !V.hasChallengeList; V.showChallenge = !!S.challenge;
    } else { V.trows = []; V.challengeList = []; V.showChallenge = false; V.tr = {}; }
    if (this.adBanner === undefined) this.adBanner = (CFG.ads.banner && CFG.ads.enabled) ? this.fillFor('banner') : null;
    var BF = this.adBanner; V.hasAdBanner = !!BF && !this.prof.noAds;
    V.bn = !BF ? {} : BF.src === 'direct' ? { isImg: true, img: BF.c.img, tag: 'Sponsored', label: 'Sponsored by ' + (BF.c.adv || 'partner') } : BF.src === 'google' ? { isG: true, tag: 'Ad', label: 'Google banner 320×50' + (BF.test ? ' · TEST MODE' : '') } : { isHouse: true, tag: 'DUELBOLT', label: 'New in the shop. Animated themes →' };
    V.hasAnnounce = !!(CFG.announce.on && CFG.announce.text); V.announce = CFG.announce.text; V.announceCls = 'announce an-' + (CFG.announce.kind || 'info');

    // quests tab
    var midnight = new Date(now); midnight.setHours(24, 0, 0, 0);
    V.qs = { resetIn: fmtLeft(midnight - now), list: P.quests.list.map(function (q) {
      var d = QUEST_POOL.filter(function (x) { return x.id === q.id; })[0] || { t: q.id, goal: 1, r: 0 }, full = q.progress >= d.goal;
      return { title: d.t, canStory: q.claimed || q.progress >= d.goal, story: function () { self.storyQuest(d.t); }, reward: '+' + d.r, pct: Math.round(100 * Math.min(q.progress, d.goal) / d.goal), progressLabel: Math.min(q.progress, d.goal) + ' / ' + d.goal, canClaim: full && !q.claimed, claimed: q.claimed, cls: 'quest' + (full ? ' full' : '') + (q.claimed ? ' claimed' : ''), claim: function () { self.claimQuest(q); } };
    }) };
    var STK = P.streak, dn = dayNum(now), playedToday = STK.last === dn;
    var week = [];
    for (var di = 6; di >= 0; di--) { var dd = new Date(now - di * 864e5); var on = STK.count > 0 && (dn - di) <= STK.last && (dn - di) > STK.last - STK.count; week.push({ label: 'SMTWTFS'.charAt(dd.getDay()), cls: 'dw' + (on ? ' on' : '') + (di === 0 ? ' today' : '') }); }
    V.st = { canStory: STK.count >= 2, count: STK.count, daysWord: STK.count === 1 ? 'day' : 'days', week: week,
      note: playedToday ? 'Today counts. See you tomorrow' : STK.count ? 'Play a game today to keep it' : 'Play a game to start a streak',
      freeze: STK.freezeWeek === weekNum(now) ? 'Your weekly freeze is used. Miss a day now and the streak resets.' : 'One free freeze per week: miss a single day and your streak survives.',
      miles: STREAK_MILES.map(function (ms) { var cl = STK.claimed.indexOf(ms.day) >= 0; return { day: ms.day, reward: rewardLabel(ms.r), canClaim: STK.count >= ms.day && !cl, claimed: cl, cls: 'ms' + (STK.count >= ms.day ? ' got' : ''), claim: function () { self.claimStreak(ms); } }; }) };
    var SX = P.season, tier = Math.floor(SX.xp / PASS_STEP);
    V.ss = { n: SX.n, daysLeft: this.seasonDaysLeft() + ' days left', tier: Math.min(tier, 10), tierPct: tier >= 10 ? 100 : Math.round(100 * (SX.xp % PASS_STEP) / PASS_STEP), tierXpLabel: tier >= 10 ? 'pass complete' : (SX.xp % PASS_STEP) + ' / ' + PASS_STEP + ' XP to next tier',
      tiers: PASS_FREE.map(function (r, i) { var cl = SX.claimed.indexOf(i) >= 0, got = i < tier; return { n: i + 1, free: rewardLabel(r), prem: rewardLabel(PASS_PREM[i]), canClaim: got && !cl, claimed: cl, cls: 'tier' + (got ? ' got' : ''), claim: function () { self.claimTier(i); } }; }) };

    // ranks tab
    var nextL = LEAGUES[LEAGUES.indexOf(lg) + 1];
    V.lg = { name: lg.n + ' league', cls: lg.cls, pct: nextL ? Math.round(100 * ((SX.lp || 0) - lg.min) / (nextL.min - lg.min)) : 100,
      sub: nextL ? (SX.lp || 0) + ' points. ' + (nextL.min - (SX.lp || 0)) + ' more for ' + nextL.n + '.' : (SX.lp || 0) + ' points. Top league.',
      ladder: LEAGUES.map(function (x) { return { name: x.n, min: x.min + '+', cls: 'ld ' + x.cls + (x === lg ? ' on' : '') }; }) };
    V.lb2 = this.boardView(S.board, now);
    V.hof = this.hofView(now);

    // shop tab
    var kinds = [['table', 'Themes'], ['fx', 'Win FX'], ['emote', 'Reactions']];
    V.shop = { tabs: kinds.map(function (k) { return { label: k[1], on: S.shopTab === k[0], cls: 'seg-b' + (S.shopTab === k[0] ? ' on' : ''), go: function () { self.setState({ shopTab: k[0] }); } }; }),
      items: CATALOG[S.shopTab].filter(function (it) { return !it.off; }).map(function (it) {
        var kind = S.shopTab, owned = P.owned[kind].indexOf(it.id) >= 0, eq = kind !== 'emote' && P.eq[kind] === it.id;
        var status, btn = '', can = false, dis = false, btnCls = 'btn btn-s btn-xs';
        if (eq) { status = 'Equipped'; }
        else if (owned) { status = 'Owned'; if (kind !== 'emote') { btn = 'Equip'; can = true; } }
        else if (it.locked) status = it.special;
        else if (it.price != null) { status = (it.lvl ? 'Level ' + it.lvl + ' or ' : '') + it.price + ' coins'; btn = 'Buy for ' + it.price; can = true; dis = P.coins < it.price; btnCls = 'btn btn-a btn-xs'; }
        else status = it.special;
        return { name: it.name || it.t, status: status, btn: btn, canAct: can, disabled: dis, btnCls: btnCls, isBack: kind === 'back', isTable: kind === 'table', isEmote: kind === 'emote', isFx: kind === 'fx', anim: !!it.anim,
          vcls: (kind === 'back' ? 'bk-' : kind === 'fx' ? 'fx-' : 'tb-') + it.id, cls: 'item' + (eq ? ' eq' : owned ? ' own' : '') + (it.locked ? ' lock' : '') + (it.anim ? ' anim' : ''), act: function () { self.shopAct(kind, it); }, pv: function () { self.sfx('open'); self.setState({ shopPv: { kind: kind, id: it.id } }); } };
      }) };
    var SPV = S.shopPv; V.hasShopPv = !!SPV;
    if (SPV) { var pit = CATALOG[SPV.kind].filter(function (x) { return x.id === SPV.id; })[0]; if (!pit) V.hasShopPv = false; else {
      var pOwned = P.owned[SPV.kind].indexOf(pit.id) >= 0, pEq = SPV.kind !== 'emote' && P.eq[SPV.kind] === pit.id, pv = { name: pit.name || pit.t, kindLabel: SPV.kind === 'table' ? 'Theme' : SPV.kind === 'fx' ? 'Win effect' : 'Reaction',
        stageCls: 'pv-stage tb-' + (SPV.kind === 'table' ? pit.id : P.eq.table), isFx: SPV.kind === 'fx', fxCls: 'pv-fx fx-' + (SPV.kind === 'fx' ? pit.id : 'confetti'), isEmote: SPV.kind === 'emote', emote: pit.t || pit.name, meO: { avCls: AVS[P.look.bg] || AVS[1], look: P.look }, look: lookFromSeed('aiko_rmx'), avCls: AVS[lookFromSeed('aiko_rmx').bg],
        close: function () { self.setState({ shopPv: null }); }, act: function () { self.shopAct(SPV.kind, pit); self.setState({ shopPv: null }); } };
      if (pEq) { pv.btn = 'Equipped'; pv.canAct = false; } else if (pOwned) { pv.btn = SPV.kind === 'emote' ? 'Owned' : 'Equip'; pv.canAct = SPV.kind !== 'emote'; }
      else if (pit.locked || pit.price == null) { pv.btn = pit.special || 'Not for sale'; pv.canAct = false; }
      else { pv.btn = P.coins < pit.price ? 'Need ' + (pit.price - P.coins) + ' more coins' : 'Buy for ' + pit.price + ' coins'; pv.canAct = P.coins >= pit.price; }
      pv.noAct = !pv.canAct; V.shopPv = pv; } }

    // profile tab
    var stt = P.stats;
    V.stats = [{ k: 'Games', v: stt.games }, { k: 'Wins', v: stt.wins }, { k: 'Win rate', v: stt.games ? Math.round(100 * stt.wins / stt.games) + '%' : '0%' }, { k: 'Accuracy', v: stt.answered ? Math.round(100 * (stt.correct || 0) / stt.answered) + '%' : '0%' },
      { k: 'Best score', v: stt.bestScore || 0 }, { k: 'Flawless games', v: stt.perfect || 0 }, { k: 'Floor duels won', v: stt.floorWins || 0 }, { k: 'Cups won', v: stt.cups || 0 }];
    (function (L) { var g = L.filter(function (x) { return x.k === 'Games'; })[0], w = L.filter(function (x) { return x.k === 'Wins'; })[0], r = L.filter(function (x) { return x.k === 'Win rate'; })[0];
      V.statHero = { v: r ? r.v : '0%', pct: parseInt(r && r.v, 10) || 0, note: (w ? w.v : 0) + ' wins in ' + (g ? g.v : 0) + ' games' };
      V.stats = L.filter(function (x) { return x !== g && x !== w && x !== r; }); })(V.stats);
    V.topicLevels = Object.keys(P.tx || {}).filter(function (k) { return P.tx[k] > 0 && topicById(k); }).sort(function (a, b) { return P.tx[b] - P.tx[a]; }).slice(0, 6).map(function (k) { var t = topicById(k), lv = tLvl(P.tx[k]); return { name: t.name, d: TOPIC_ICON[t.ic], cls: 'tlv tc-' + tColor(t.id), lvl: 'Lv ' + lv, open: function () { self.setState({ tab: 'play' }); self.openTopic(k); } }; });
    V.hasTopicLevels = V.topicLevels.length > 0;
    V.inv = { status: P.invite.joined ? 'Unlocked. You both got the Friendship back.' : 'Your code: ' + P.invite.code + '. Waiting for a friend to join.', canSim: false,
      copyD: S.inviteCopied === 'ok' ? IC.check : IC.copy, copyLabel: S.inviteCopied === 'ok' ? 'Invite copied' : S.inviteCopied === 'fail' ? "Couldn't copy" : 'Copy invite' };
    V.set = { sound: 'set-row' + (S.sound ? ' on' : ''), motion: 'set-row' + (S.motion ? ' on' : ''), haptics: 'set-row' + (S.haptics ? ' on' : ''), cb: 'set-row' + (S.cb ? ' on' : '') };
    V.cbOn = !!S.cb;
    V.themes = [['dark', 'Dark'], ['light', 'Light'], ['system', 'System']].map(function (t) { return { label: t[1], on: S.theme === t[0], cls: 'seg-b' + (S.theme === t[0] ? ' on' : ''), go: function () { self.setTheme(t[0]); } }; });
    V.friends = P.friends.map(function (f) { var on = self.isOnline(f.name); return { name: f.name, flag: FLAGS[f.cc] || FLAGS.XX, avCls: AVS[lookFromSeed(f.name).bg], online: on, status: on ? 'Online' : 'Last seen ' + (1 + hashStr(f.name) % 9) + 'h ago', stCls: 'fr-st' + (on ? ' on' : ''), invite: function () { self.inviteFriend(f); } }; });
    V.hasFriends = V.friends.length > 0;
    var isFr = function (n) { return P.friends.some(function (f) { return f.name === n; }); };
    var recAll = P.recent.filter(function (r) { return !isFr(r.name); });
    V.recentCount = recAll.length; V.recentMore = recAll.length > 6; V.recentMoreLabel = S.allRecent ? 'Show less' : 'Show all ' + recAll.length;
    var POOL = WORLD.map(function (w) { return { name: w.user, cc: w.cc }; }).concat(SLO_NAMES.map(function (n) { return { name: n, cc: 'SI' }; })).concat(P.recent.map(function (r) { return { name: r.name, cc: r.cc }; }));
    var seenN = {}; POOL = POOL.filter(function (x) { if (seenN[x.name] || x.name === P.name) return false; seenN[x.name] = 1; return true; });
    var fq = String(S.fq || '').trim().toLowerCase();
    var mkP = function (x, note) { var added = isFr(x.name); return { name: x.name, flag: FLAGS[x.cc] || FLAGS.XX, avCls: AVS[lookFromSeed(x.name).bg], when: note, added: added, canAdd: !added, add: function () { self.addFriend(x); } }; };
    V.fq = S.fq || ''; V.hasQuery = fq.length >= 2;
    V.found = V.hasQuery ? POOL.filter(function (x) { return x.name.toLowerCase().indexOf(fq) >= 0; }).slice(0, 8).map(function (x) { return mkP(x, CC_NAME[x.cc] || ''); }) : [];
    V.noFound = V.hasQuery && !V.found.length;
    var sugg = [], sseen = {};
    P.friends.forEach(function (f) { for (var k = 0; k < 2; k++) { var x = POOL[(hashStr(f.name) + k * 7) % POOL.length]; if (x && !isFr(x.name) && !sseen[x.name] && x.name !== f.name) { sseen[x.name] = 1; sugg.push(mkP(x, 'Friend of ' + f.name)); } } });
    V.suggest = sugg.slice(0, 5); V.hasSuggest = V.suggest.length > 0;
    V.recent = recAll.slice(0, S.allRecent ? 50 : 6).map(function (r) { return { name: r.name, flag: FLAGS[r.cc] || FLAGS.XX, avCls: AVS[lookFromSeed(r.name).bg], when: 'Played ' + fmtAgo(now - r.at), add: function () { self.addFriend(r); } }; });
    V.hasRecent = V.recent.length > 0;

    // onboarding
    var O = S.ob; if (!O.look) O.look = Object.assign({}, P.look);
    V.showOnboard = !!O.open;
    var obInitial = (String(O.name || '').trim().charAt(0) || '?').toUpperCase();
    V.ob = { title: O.edit ? 'Edit profile' : 'Trivia duels in ' + TOPICS.length + ' topics', sub: O.edit ? 'Change how others see you in duels.' : 'Pick a name and a face. Then play 7 quick questions against an opponent. No sign-up needed.', isNew: !O.edit,
      err: O.err || '', hasErr: !!O.err, nameLocked: O.edit && this.renameDaysLeft() > 0, nameHint: O.edit ? (this.renameDaysLeft() > 0 ? 'You can change your username again in ' + this.renameDaysLeft() + ' days.' : 'You can change your username once every 30 days.') : 'This is your username. Friends find you with it.',
      name: O.name, nameShown: String(O.name || '').trim() || 'Your name', initial: obInitial, avCls: AVS[O.look.bg], cta: O.edit ? 'Save' : 'Let’s play', canCancel: !!O.edit,
      onName: function (e) { if (O.edit && self.renameDaysLeft() > 0) return; self.setState({ ob: Object.assign({}, self.state.ob, { err: '', name: String(e && e.target ? e.target.value : '').replace(/[^A-Za-z0-9_.]/g, '').slice(0, 16) }) }, function () { self.netNameCheck(); }); },
      shuffle: function () { self.setState({ ob: Object.assign({}, self.state.ob, { name: randomNick() }) }); },
      save: function () { self.saveProfile(); }, cancel: function () { self.setState({ ob: Object.assign({}, self.state.ob, { open: false }) }); },
      look: O.look, randomize: function () { var lk = lookFromSeed(Math.random()); self.setState({ ob: Object.assign({}, self.state.ob, { look: lk }) }); },
      parts: LOOK_KEYS.map(function (k) { var list = FACE[k[1]], cur = O.look[k[0]] || 0, n = list.length; var mk = function (d) { return function () { var pt = {}; pt[k[0]] = (cur + d + n) % n; self.obLook(pt); }; }; return { label: k[2], value: list[cur].n, prev: mk(-1), next: mk(1), prevAria: 'Previous ' + k[2].toLowerCase(), nextAria: 'Next ' + k[2].toLowerCase() }; }),
      swatchRows: [['skin', FACE.skins, 'Skin'], ['hc', FACE.hairColors, 'Hair color'], ['bg', AVS.map(function (a, i) { return { n: BG_NAMES[i], c: 'var(--' + a + ')' }; }), 'Background']].map(function (r) { return { label: r[2], items: r[1].map(function (it, i) { var on = (O.look[r[0]] || 0) === i; return { name: it.n, c: it.c, on: on, cls: 'swb' + (on ? ' on' : ''), pick: function () { var pt = {}; pt[r[0]] = i; self.obLook(pt); } }; }) }; }),
      countries: COUNTRIES.map(function (c) { return { name: c.name, flag: FLAGS[c.cc], on: O.cc === c.cc, cls: 'cc-opt' + (O.cc === c.cc ? ' on' : ''), pick: function () { self.setState({ ob: Object.assign({}, self.state.ob, { cc: c.cc }) }); } }; }) };

    // cpu sheet
    var C0 = S.cpu;
    V.showCpu = !!C0.open;
    V.cpu = { sizes: [2, 3, 4].map(function (n) { return { label: n + ' players', on: C0.n === n, cls: 'seg-b' + (C0.n === n ? ' on' : ''), pick: function () { var st = { cpu: Object.assign({}, self.state.cpu, { n: n }) }; if (n > 2 && self.state.mode === 'extreme') { st.mode = 'classic'; self.toast('Floor duel is 1 vs 1, so this is a Duel.'); } self.setState(st, function () { self.saveSettings(); }); } }; }),
      levels: ['easy', 'normal', 'hard'].map(function (l) { return { label: LEVEL_WORD[l], on: C0.lvl === l, cls: 'seg-b' + (C0.lvl === l ? ' on' : ''), pick: function () { self.setState({ cpu: Object.assign({}, self.state.cpu, { lvl: l }) }); } }; }),
      hint: (C0.lvl === 'easy' ? 'Easy computer players answer slowly and get about half right.' : C0.lvl === 'hard' ? 'Hard computer players answer fast and rarely miss.' : 'Normal computer players get about two in three right.') + (this.topicPick ? ' Topic: ' + topicById(this.topicPick).name + '.' : ' Random topic you follow.') + '', start: S.mode === 'extreme' ? 'Start Floor duel' : C0.n === 2 ? 'Start duel' : 'Start ' + C0.n + '-player game' };

    // lobby
    var L = this.lobby;
    V.gTopic = g && S.screen === 'game' ? topicById(g.tid).name : '';
    V.modeBadge = this.chaos ? 'Speed ×2 XP' : g && S.screen === 'game' && this.source === 'cup' ? 'Quiz Cup' : g && S.screen === 'game' && this.asyncCh && this.asyncCh.daily ? 'Daily Duel' : (g && S.screen === 'game' ? g.mode : S.mode) === 'extreme' ? 'Floor duel' : 'Duel';
    V.modeBadgeCls = this.chaos ? 'xm-badge chaos-badge' : V.modeBadge === 'Floor duel' ? 'xm-badge' : 'cl-badge';
    V.lb = { dots: GLOBE_DOTS, pins: [], seats: [], searching: false, full: false, reel: [], reelCls: 'rl-strip' };
    if (L) {
      var el = L.frozenEl != null ? L.frozenEl : Math.min(L.limit, now - L.t0), left = Math.max(0, L.limit - el);
      var filled = L.slots.filter(function (x) { return !!x; }).length, dots = GLOBE_DOTS.slice();
      L.slots.forEach(function (s) { if (s && s.kind === 'human') { dots.push({ x: s.gx, y: s.gy, dl: 0, cls: 'gdot hit' }); V.lb.pins.push({ x: s.gx, y: s.gy, label: s.name }); } });
      var seats = [{ cls: 'lseat you', avCls: mp.av, initial: mp.initial, name: mp.name, sub: 'Level ' + li.level, hasFlag: true, flag: mp.flag, isBot: false }];
      L.slots.forEach(function (s, i) {
        if (!s) seats.push({ cls: 'lseat search', avCls: 'av-search', initial: '', name: 'Searching…', sub: 'Seat ' + (i + 2), hasFlag: false, isBot: false });
        else if (s.kind === 'bot') seats.push({ cls: 'lseat bot', avCls: s.av, look: s.look, initial: s.initial, name: s.name, sub: (s.persona ? s.persona.title : 'Computer') + ', ' + LEVEL_WORD[s.lvl || 'normal'].toLowerCase(), hasFlag: false, isBot: true });
        else seats.push({ cls: 'lseat found', avCls: s.av, initial: s.initial, name: s.name, sub: 'Level ' + s.level, flag: s.flag, hasFlag: true, isBot: false });
      });
      V.lb = { dots: dots, pins: V.lb.pins, seats: seats, searching: !L.done, full: !!L.full,
        title: L.full ? 'Opponent found' : this.chaos ? 'Speed Weekend: finding an opponent' : 'Finding an opponent',
        sub: L.full ? 'Get ready. First question coming up.' : (this.chaos ? 'Speed duel' : xm ? 'Floor duel' : 'Duel') + ' in ' + (this.topicPick ? topicById(this.topicPick).name : 'a topic you follow'),
        scan: SCAN[L.scan % SCAN.length], secs: L.done ? '0' : String(Math.ceil(left / 1000)), dash: (163.4 * (1 - left / L.limit)).toFixed(1),
        filledLabel: filled ? 'Opponent found' : 'Searching…',
        cdText: L.done ? 'Your opponent is here.' : 'Matching you with a player at your level.',
        fullSub: 'Your opponent is here. Let’s go!' };
      (function () { var opp = L.slots.filter(function (x) { return !!x; })[0], off = Math.floor((L.t0 || 0) / 997) % WORLD.length, rl = [];
        for (var ri = 0; ri < 8; ri++) { var w = WORLD[(off + ri * 7) % WORLD.length], wn = w.user || w.name; rl.push({ avCls: AVS[lookFromSeed(wn).bg], name: wn }); }
        V.lb.reel = opp ? [{ avCls: opp.av, look: opp.look, name: opp.name }] : rl.concat(rl);
        V.lb.reelCls = 'rl-strip ' + (opp ? 'rl-hit' : 'rl-spin'); })();
    }

    // cup
    var CU = this.cup;
    if (CU) {
      var pv2 = function (pr, wins, isW, meRow) { return { name: pr.kind === 'you' ? pr.name + ' (you)' : pr.name, initial: pr.initial, avCls: pr.av, flag: pr.flag, hasFlag: !!pr.flag, wins: wins + ' right', cls: 'cp' + (isW ? ' win' : '') + (meRow ? ' me' : '') }; };
      var stageTxt = { r1: 'Round 1: 3 quizzes in your group. Most right answers over the 3 quizzes goes to the final.', final: 'You’re in the final! 3 quizzes, most right answers takes the cup.', out: 'Knocked out in your group. The final is being played.', done: CU.champion ? (CU.champion.kind === 'you' ? (CU.live ? 'You are the champion! +500 coins and +300 XP' : 'You won the practice cup! Rewards are for the live Saturday cup.') : CU.champion.name + ' wins the cup.') : '' };
      V.cup = { liveCls: EV.cupLive ? 'live-tag' : 'cl-badge', liveLabel: EV.cupLive ? 'Live tonight' : 'Practice cup', canStory: CU.stage === 'done' && CU.champion && CU.champion.kind === 'you', status: stageTxt[CU.stage],
        tables: CU.tables.map(function (t, ti) { return { id: t.id, cls: 'ctab' + (ti === 0 ? ' mine' : '') + (t.winner >= 0 ? ' done' : ''), state: t.winner >= 0 ? 'Winner: ' + t.players[t.winner].name : ti === 0 ? 'Game ' + ((t.games || 0) + 1) + ' of 3' : 'Playing…',
          players: t.players.map(function (p, i) { return pv2(p, t.wins[i], t.winner === i, p.kind === 'you'); }) }; }),
        finalCls: 'ctab final' + (CU.stage === 'final' ? ' mine' : '') + (CU.stage === 'done' ? ' done' : ''),
        finalState: CU.stage === 'done' ? 'Champion: ' + CU.champion.name : CU.final ? 'Game ' + ((CU.final.games || 0) + 1) + ' of 3' : 'Waiting for group winners',
        finalPlayers: CU.final ? CU.final.players.map(function (p, i) { return pv2(p, CU.final.wins[i], CU.final.winner === i, p.kind === 'you'); }) : [0, 1, 2, 3].map(function (i) { return { name: 'Winner of group ' + 'ABCD'.charAt(i), initial: '?', avCls: 'av-search', hasFlag: false, wins: '', cls: 'cp tbd' }; }),
        canPlay: CU.stage === 'r1' || CU.stage === 'final', playLabel: CU.stage === 'final' ? 'Play the final, game ' + ((CU.final.games || 0) + 1) + ' of 3' : 'Play group A, game ' + ((CU.tables[0].games || 0) + 1) + ' of 3',
        canWatch: CU.stage === 'out', isDone: CU.stage === 'done' };
    }

    // room
    var R = S.room, code = R.code, tiles = [];
    for (var ci = 0; ci < code.length; ci++) tiles.push(code[ci] === '-' ? { c: '–', cls: 'tile dash', d: 0 } : { c: code[ci], cls: 'tile ' + TILE_CC[tiles.length % 4], d: ci * 70 });
    var posBy = { 2: ['p-b', 'p-t'], 3: ['p-b', 'p-l', 'p-r'], 4: ['p-b', 'p-l', 'p-t', 'p-r'] }[R.size];
    V.rm = { host: R.tab === 'host', join: R.tab === 'join', hostCls: 'tab' + (R.tab === 'host' ? ' on' : ''), joinCls: 'tab' + (R.tab === 'join' ? ' on' : ''),
      tiles: tiles, codeAria: 'Room code: ' + code.split('').join(' '), copyD: R.copied === 'ok' ? IC.check : IC.copy, copyLabel: R.copied === 'ok' ? 'Invite copied' : 'Copy invite',
      copyHint: R.copied === 'fail' ? "Couldn't copy. Send the code to your friend yourself." : 'Send the code to a friend. They join your room with it.',
      seats: posBy.map(function (pz, i) { var gst = (R.guests || [])[i - 1]; if (i > 0 && gst) return { cls: 'rt-seat ' + pz + (gst.status === 'joined' ? ' ready' : ' invited'), empty: false, filled: true, name: gst.name, avCls: AVS[lookFromSeed(gst.name).bg], sub: gst.status === 'joined' ? 'Ready' : gst.status === 'notified' ? 'Notified' : 'Invited' }; return i === 0 ? { cls: 'rt-seat ' + pz + ' ready', empty: false, filled: true, name: mp.name, avCls: mp.av, look: mp.look, sub: 'Host' } : { cls: 'rt-seat empty ' + pz, empty: true, filled: false, name: 'Open seat', sub: 'Waiting for a friend' }; }),
      countLabel: '1 of ' + R.size,
      sizes: [2, 3, 4].map(function (n) { return { label: String(n), on: R.size === n, cls: 'seg-b' + (R.size === n ? ' on' : ''), aria: n + ' players', pick: function () { self.setRoom({ size: n }); if (n > 2 && self.state.mode === 'extreme') { self.setState({ mode: 'classic' }); self.toast('Floor duel is 1 vs 1, so this is a Duel.'); } } }; }),
      clsClassic: 'seg-b' + (xm ? '' : ' on'), clsExtreme: 'seg-b' + (xm ? ' on xon' : ''), joinCode: R.joinCode, joinMsg: R.joinMsg, hasMsg: !!R.joinMsg };

    // overlays
    V.showShare = !!this.share;
    if (this.share) { var sh = this.share; V.share = { illu: illuView(sh.tid || this.prof.lastT || TOPICS[0].id), artCls: 'sc-art tc-' + tColor(sh.tid || this.prof.lastT || TOPICS[0].id), cls: 'scard ' + sh.cls, kicker: sh.k, big: sh.big, sub: sh.sub, c1: sh.c1, c2: sh.c2, hint: S.shareMsg || 'On your phone, pick Instagram or Facebook → Story. On a computer the image is saved.', copyLabel: 'Save image' }; }
    else V.share = { c1: fakeCard('coral', 'num', 1), c2: fakeCard('coral', 'num', 1) };
    V.showLevelUp = !!this.lvUp && !this.ad && (!this.lvUp.at || Date.now() >= this.lvUp.at || !this.result); V.lv = this.lvUp || {};
    V.hasToast = !!this.toastText; V.toast = this.toastText;
    V.hasAd = !!this.ad;
    if (this.ad) {
      var A = this.ad, aleft = A.frozenLeft != null ? A.frozenLeft : Math.max(0, A.secs - (Date.now() - A.t0) / 1000);
      V.ad = { pct: Math.round(100 * (1 - aleft / A.secs)), secsLabel: A.done ? 'Done' : Math.ceil(aleft) + ' s',
        kicker: A.kind === 'pre' ? 'While we find your opponent' : A.kind === 'post' ? 'Between games' : 'Reward ad',
        spec: A.kind === 'reward' ? 'Rewarded video · ' + A.secs + ' s' : 'Video ad · 16:9 · ' + A.secs + ' s · not skippable',
        note: A.kind === 'pre' ? 'The search keeps running in the background. Your seat is safe.' : A.kind === 'post' ? 'Both players watch at the same time, then the next game starts together.' : A.done ? 'Thanks for watching!' : 'Watch to the end to get +' + A.coins + ' coins.',
        canClaim: A.kind === 'reward' && A.done, claimLabel: 'Claim +' + A.coins + ' coins',
        canClose: A.kind === 'reward' && !A.done, closeLabel: 'No thanks' };
      var F = A.fill || { src: 'google', test: true, slot: '' };
      V.ad.isDirect = F.src === 'direct'; V.ad.isGoogle = F.src === 'google'; V.ad.isHouse = F.src === 'house';
      if (F.src === 'direct') { V.ad.img = F.c.img; V.ad.adv = 'Sponsored by ' + (F.c.adv || 'Partner'); V.ad.cta = (F.c.cta || 'Learn more') + ' ↗'; V.ad.tag = 'Sponsored'; }
      else if (F.src === 'google') { V.ad.tag = 'Ad'; V.ad.gLabel = 'Google ' + (A.kind === 'reward' ? 'rewarded' : 'interstitial') + (F.test ? ' · TEST MODE' : ''); V.ad.gSlot = F.slot ? 'Slot ' + F.slot : 'No slot ID yet. Google picks a default'; }
      else { V.ad.tag = 'DUELBOLT'; V.ad.houseT = 'Season pass is live'; V.ad.houseS = 'Unlock animated themes and win effects in the shop.'; }
    } else V.ad = {};
    V.set.music = 'set-row' + (S.music ? ' on' : ''); V.musicOn = !!S.music;
    var adsLeft = this.adsLeftToday();
    V.shopAds = { rewardSub: adsLeft ? adsLeft + ' of ' + REWARD_PER_DAY + ' left today' : 'Back tomorrow', canReward: adsLeft > 0, noReward: adsLeft <= 0,
      noAdsTitle: P.noAds ? 'Ads removed' : 'Remove ads', noAdsSub: P.noAds ? 'No ads before or between games. Reward ads stay optional.' : 'No ads before or between games · price set at launch',
      noAdsBtn: P.noAds ? 'Undo (demo)' : 'Simulate purchase' };
    V.exitText = this.source === 'online' ? (CFG.rules.exitLp ? 'Leaving counts as a loss: −' + CFG.rules.exitLp + ' season points.' : 'Leaving counts as a loss and earns no season points.') : this.source === 'cup' ? 'Leaving knocks you out of the cup.' : 'This game won’t count.';
    V.showRules = !!S.rules;
    V.hasReport = !!S.report; var RP = S.report || {};
    V.rpt = { q: RP.text, cantSend: !RP.reason };
    V.reasons = [['wrong', 'The answer is wrong'], ['unclear', 'Question is unclear'], ['typo', 'Typo or spelling'], ['offensive', 'Offensive'], ['outdated', 'Out of date']].map(function (x) { return { label: x[1], cls: 'reason' + (RP.reason === x[0] ? ' on' : ''), on: RP.reason === x[0], pick: function () { self.setState({ report: Object.assign({}, self.state.report, { reason: x[0] }) }); } }; });
    V.ruleCards = []; var _unused = [
      { c: fakeCard('violet', 'skip'), t: 'Skip', d: 'The next player loses their turn.' },
      { c: fakeCard('teal', 'rev'), t: 'Reverse', d: 'Direction flips. With two players it works as a skip.' },
      { c: fakeCard('coral', 'd2'), t: '+2', d: 'The next player draws 2 and loses their turn.' },
      { c: fakeCard(null, 'wild'), t: 'Wild', d: 'Pick the next color. Playable any time.' },
      { c: fakeCard(null, 'w4'), t: '+4', d: 'Pick a color; the next player draws 4 and loses their turn. Only when you have no card of the active color.' }
    ];
    V.colorKey = OPT_C.map(function (c) { return { cls: 'c-' + c, d: SHAPES[SHAPE_OF[c]], name: COLOR_NAME[c], shape: SHAPE_NAME[c] }; });

    // game
    V.ghosts = []; for (var gi = 0; gi < 14; gi++) V.ghosts.push({ id: 'tw-ghost-' + gi });
    V.seats = []; V.hand = []; V.under = []; V.top = fakeCard('coral', 'num', 0); V.topRot = 0;
    V.hasBanner = false; V.picking = false; V.hasResult = false; V.showExit = false; V.pending = false; V.hasMulti = false; V.hasRematch = false;
    V.hasTwistBtn = false; V.hasCatch = false; V.hasChain = false; V.hasSecs = false; V.tPct = 0; V.tbarCls = 'tbar idle'; V.tFillCls = '';
    V.res = { rows: [], quests: [] }; V.rlog = []; V.hasRlog = false; V.confetti = []; V.hasConfetti = false; V.fireworks = []; V.hasFireworks = false; V.coinsFx = []; V.hasCoinsFx = false; V.coach = { show: false }; V.rp = this.replayView(); V.rpNone = !V.rp.has; V.colorChoices = []; V.rmList = [];
    V.gSim = false; V.gCupTag = false; V.emoteOpen = !!S.emoteOpen; V.meHasEmote = false; V.moreL = false; V.moreR = false;
    V.emoteList = EMOTES.filter(function (e2) { return P.owned.emote.indexOf(e2.id) >= 0; }).map(function (e2) { return { text: e2.t, send: function () { self.sendEmote(e2.t); } }; });
    V.coach = this.voltCoach();
    V.showConsent = !!S.consent && !this.preview; var CS = S.cs || {};
    V.cs = { adultCls: 'seg-b' + (CS.age === 'adult' ? ' on' : ''), childCls: 'seg-b' + (CS.age === 'child' ? ' on' : ''), adultOn: CS.age === 'adult' ? 'true' : 'false', childOn: CS.age === 'child' ? 'true' : 'false',
      needAge: !!CS.needAge && !CS.age, more: !!CS.more, kid: CS.age === 'child', notKid: CS.age !== 'child', adsCls: 'set-row' + (CS.ads ? ' on' : '') + (CS.age === 'child' ? ' dis' : ''), anaCls: 'set-row' + (CS.ana ? ' on' : '') + (CS.age === 'child' ? ' dis' : ''), adsOn: CS.ads ? 'true' : 'false', anaOn: CS.ana ? 'true' : 'false',
      allLabel: CS.age === 'child' ? 'Continue' : 'Accept all', moreLabel: CS.more ? 'Hide choices' : 'Choose' };
    V.hasDelAsk = !!S.delAsk; V.under15 = !!S.under15;
    var BT = S.beta; V.showBeta = !!BT && !S.consent && !this.preview; V.beta = BT ? { code: BT.code, err: BT.err || '', hasErr: !!BT.err, busy: !!BT.busy } : {};
    var KP = S.keep, AC = this.acct || {}; V.showKeep = !!KP && !this.preview; V.keep = { email: KP ? KP.email : '', err: KP ? KP.err || '' : '', hasErr: !!(KP && KP.err), busy: !!(KP && KP.busy),
      emailNote: AC.email ? AC.email : AC.pendingEmail ? 'Check your inbox for ' + AC.pendingEmail : '' };
    V.showStart = !!S.start && S.screen === 'hub' && !S.consent && !S.beta; if (V.showStart) { var sids = START_IDS.filter(function (x) { var t = topicById(x); return t && !t.audio; }).slice(0, 9); V.startTiles = sids.map(function (id) { var t = topicById(id); return { name: t.name, illu: illuView(id), cls: 'itile tc-' + tColor(id), pick: function () { self.startPick(id); } }; }); V.startMe = { name: P.name, look: P.look, avCls: AVS[P.look.bg] || AVS[1] }; }
    V.booting = !!this.booting;
    V.busyBoard = this.isBusy('board'); V.busyTBoard = this.isBusy('tboard'); V.busyReport = this.isBusy('report'); V.notBusyReport = !V.busyReport; V.boardCls = 'board' + (V.busyBoard ? ' is-hidden' : ''); V.skel = [1, 2, 3, 4, 5, 6];
    var LG = S.legal && LEGAL[S.legal]; V.hasLegal = !!LG; V.legal = LG ? { title: LG.title, updated: 'Last updated ' + LG.updated, intro: LG.intro, sections: LG.sections.map(function (x, i) { return { h: (i + 1) + '. ' + x.h, p: x.p.map(function (t) { return { t: t }; }) }; }), other: S.legal === 'terms' ? 'Privacy Policy' : 'Terms of Use', isTerms: S.legal === 'terms', isPriv: S.legal !== 'terms' } : {};
    V.set.adsP = 'set-row' + (S.adsP ? ' on' : ''); V.set.ana = 'set-row' + (S.ana ? ' on' : ''); V.adsPOn = !!S.adsP; V.anaOn = !!S.ana;
    V.guide = { show: !!(this.guide && this.guide.open) && S.screen === 'hub' };
    V.tour = { show: false };
    if (this.tour && this.tour.rect && S.screen === 'hub') {
      var TR0 = this.tour.rect, steps0 = this.tourSteps(), st0 = steps0[this.tour.i] || {}, vw = window.innerWidth || 390, vh = window.innerHeight || 844, pad0 = 8, bw = Math.min(340, vw - 24);
      var bx = Math.max(12, Math.min(vw - bw - 12, TR0.x + TR0.w / 2 - bw / 2)), below = TR0.y + TR0.h / 2 < vh * 0.55, shown = steps0.filter(function (x) { return !!self.tourEl(x); }).length, nIdx = steps0.slice(0, this.tour.i + 1).filter(function (x) { return !!self.tourEl(x); }).length;
      V.tour = { show: true, x: Math.round(TR0.x - pad0), y: Math.round(TR0.y - pad0), w: Math.round(TR0.w + pad0 * 2), h: Math.round(TR0.h + pad0 * 2), title: st0.t, text: st0.s, n: nIdx + ' / ' + shown, next: nIdx >= shown ? 'Finish' : 'Next',
        bx: Math.round(bx), bw: Math.round(bw), bt: below ? Math.round(TR0.y + TR0.h + pad0 + 14) + 'px' : 'auto', bb: below ? 'auto' : Math.round(vh - TR0.y + pad0 + 14) + 'px', bCls: 'gt-b ' + (below ? 'below' : 'above') + ' volt-happy' };
    }
    V.q = {}; V.opts = []; V.qPlayers = []; V.fl = {}; V.vs = { show: false }; V.race = { show: false }; V.bolt = false;
    if (g) {
      if (this.vs) {
        var vsMe = this.pf(0), vsOp = this.pf(1), vt = topicById(g.tid), vstep = this.vs.step;
        V.vs = { show: true, cls: 'vs-ov step-' + vstep + ' tc-' + tColor(g.tid), artCls: 'vs-art tc-' + tColor(g.tid) + (vstep !== 'vs' ? ' counting' : ''), counting: vstep !== 'vs', topic: vt.name, illu: illuView(g.tid), mode: vstep !== 'vs' ? 'Get ready' : g.kind === 'floor' ? 'Floor duel, 30 s each' : g.audio ? g.qs.length + ' tunes' : g.qs.length + ' questions',
          me: { name: vsMe.name, avCls: vsMe.av, look: vsMe.look, sub: 'Level ' + levelInfo(this.prof.xp).level }, op: { name: vsOp.name, avCls: vsOp.av, look: vsOp.look, sub: g.pending ? 'Plays the same questions later' : this.asyncCh ? 'Got ' + this.asyncCh.them.h + ' right. Beat it!' : g.n > 2 ? '+' + (g.n - 2) + ' more' : vsOp.kind === 'bot' ? 'Computer' : 'Level ' + (vsOp.level || 1), isBot: vsOp.kind === 'bot', flag: vsOp.flag, hasFlag: !!vsOp.flag },
          n3: vstep === 'n' && this.vs.n === 3, n2: vstep === 'n' && this.vs.n === 2, n1: vstep === 'n' && this.vs.n === 1, go: vstep === 'go', tense: this.challengeGame || this.source === 'cup', tag: this.challengeGame ? (this.asyncCh && this.asyncCh.daily ? 'Daily Duel' : 'Challenge') : this.source === 'cup' ? (this.cup && this.cup.stage === 'final' ? 'Cup final' : 'Quiz Cup') : this.source === 'tutorial' ? 'Practice' : '' };
        V.vs.hasTag = !!V.vs.tag;
      }
      if (g.n === 2) { var HH = g.hits || g.rights, rs0 = g.kind === 'floor' ? g.clocks[0] : HH[0] * 1000 + g.scores[0], rs1 = g.kind === 'floor' ? g.clocks[1] : HH[1] * 1000 + g.scores[1], rt = rs0 + rs1; V.race = { show: !g.pending, me: rt ? Math.round(100 * rs0 / rt) : 50, cls: 'race' + (rs0 > rs1 ? ' lead' : rs1 > rs0 ? ' behind' : '') }; }
      V.bolt = g.kind === 'quiz' && g.phase === 'reveal' && !!g.bolt;
      V.gSim = this.source === 'online' || this.source === 'cup';
      if (this.source === 'cup' && this.cup) { var CT = this.cupTable(); V.gCupTag = true; V.cupTagLabel = (this.cup.stage === 'final' ? 'Final' : 'Group ' + CT.id) + ', game ' + Math.min(3, (CT.games || 0) + 1) + ' of 3'; }
      V.isQuiz = g.kind === 'quiz'; V.isFloor = g.kind === 'floor';
      var gt = topicById(g.tid);
      V.qPlayers = g.scores.map(function (sc, p) { var pr = self.pf(p), em = self.emo[p], answered = g.kind === 'quiz' && g.phase === 'q' && g.picks[p] != null, rev = g.kind === 'quiz' && g.phase === 'reveal';
        return { name: p === 0 ? pr.name : pr.name, avCls: pr.av, look: pr.look, flag: pr.flag, hasFlag: !!pr.flag && p > 0, isBot: pr.kind === 'bot', sCls: 'qp-s' + (g.phase === 'reveal' && g.last && g.last[p] > 0 ? ' bump' : ''), score: g.absent && g.absent[p] ? '?' : g.kind === 'floor' ? g.rights[p] : (g.hits || g.rights)[p], unit: 'right', pts: g.absent && g.absent[p] ? 'plays later' : (rev && g.last[p] > 0 ? '+' + g.last[p] + ' pts' : sc + ' pts'), ptsCls: 'qp-pts' + (rev && g.last[p] > 0 ? ' up' : ''), rightsLabel: g.rights[p] + ' right', clockCls: 'qp-cl' + (g.kind === 'floor' && g.clocks[p] < 5 ? ' low' : ''), state: g.kind === 'floor' && g.phase !== 'over' && g.turn !== p ? 'Paused' : '', cls: 'qp' + (p === 0 ? ' qme' : '') + (answered ? ' qdone' : '') + (g.kind === 'floor' && g.turn === p && g.phase !== 'over' ? ' qturn' : '') + (g.winner === p ? ' qwin' : ''),
          answered: answered, gain: rev && g.last[p] > 0 ? '+' + g.last[p] + ' pts' : '', hasGain: false, miss: rev && !(g.last[p] > 0), hasEmote: !!em, emote: em ? em.text : '',
          clock: g.kind === 'floor' ? g.clocks[p].toFixed(1) : '', clockPct: g.kind === 'floor' ? Math.round(100 * g.clocks[p] / CFG.rules.floorSec) : 0, low: g.kind === 'floor' && g.clocks[p] < 5 }; });
      V.qPlayersCls = 'qplayers n' + g.n;
      if (g.kind === 'quiz') {
        var Q = g.qs[Math.min(g.i, g.qs.length - 1)], left = g.frozenLeft != null ? g.frozenLeft : g.phase === 'q' ? Math.max(0, g.sec - (Date.now() - g.t0) / 1000) : g.phase === 'intro' ? g.sec : 0, rev = g.phase === 'reveal', last = g.i === g.qs.length - 1 && CFG.rules.lastDouble;
        var streak = 0; for (var li2 = g.log.length - 1; li2 >= 0 && g.log[li2].ok; li2--) streak++;
        V.q = { introCls: 'qintro' + (last && g.phase === 'intro' ? ' lastq' : ''), lastIntro: !!(last && g.phase === 'intro'), topic: gt.name, round: 'Question ' + Math.min(g.i + 1, g.qs.length) + ' of ' + g.qs.length, intro: g.phase === 'intro', showQ: g.phase !== 'intro', last: last, introBig: last ? 'Last question' : 'Question ' + (g.i + 1), introSub: last ? 'Counts as two right answers' : gt.name, introCard: qCard(last ? 'amber' : OPT_C[g.i % 4], last ? '×2' : String(g.i + 1)),
          text: g.audio ? 'Which piece is this?' : Q.txt, hasText: g.audio || !!Q.txt, srText: Q.q, noText: !g.audio && !Q.txt, hasImg: !!Q.img, img: Q.img, bg: Q.img ? "url('" + Q.img + "')" : 'none', alt: Q.alt || 'Photo for this question', imgCls: 'q-img' + (g.imgLoading ? ' loading' : '') + (Q.qt === 'photo' ? ' solo' : ''), audio: !!g.audio, secs: Math.ceil(left), ring: (163.4 * (1 - left / g.sec)).toFixed(1), ringCls: 'ring-t' + (left < 3.5 && g.phase === 'q' ? ' low' : '') + (rev ? ' done' : ''),
          cardCls: 'qcard' + (rev ? (g.last[0] > 0 ? ' ok' : ' no') : '') + (last ? ' last' : '') + (Q.img ? (Q.txt ? ' photo' : ' photo solo') : ''), combo: rev && streak >= 2 && g.log.length && g.log[g.log.length - 1].ok, comboLabel: streak + ' in a row!',
          dots: g.qs.map(function (x, i) { var l = g.log[i]; return { cls: 'qdot' + (i === g.i && !rev ? ' cur' : '') + (l ? (l.ok ? ' ok' : ' no') : '') }; }),
          status: g.phase === 'q' ? (g.picks[0] != null ? 'Locked in. Waiting for ' + (g.n === 2 ? this.pf(1).name : 'the others') : g.i === 0 ? 'Most right answers wins. Speed breaks a tie.' : '') : rev ? (g.last[0] > 0 ? (g.bolt ? 'Lightning fast! +' : 'Right! +') + g.last[0] : g.picks[0] == null ? 'Time’s up' : 'Not this time') : '' };
        V.opts = Q.opts.map(function (o, i) { var cls = 'opt c-' + OPT_C[i]; if (rev) { if (i === Q.right) cls += ' right'; else if (i === g.picks[0]) cls += ' wrong'; else cls += ' dim'; } else if (i === g.picks[0]) cls += ' picked'; else if (g.picks[0] != null) cls += ' dim';
          var who = []; if (rev) for (var p = 0; p < g.n; p++) if (g.picks[p] === i) { var pr = self.pf(p); who.push({ name: pr.name, avCls: pr.av, look: pr.look }); }
          return { label: o, key: String(i + 1), cls: cls, shapeD: SHAPES[SHAPE_OF[OPT_C[i]]], i: i, go: self['answer' + i], dis: rev || g.picks[0] != null || g.phase !== 'q', who: who, hasWho: who.length > 0, aria: 'Answer ' + (i + 1) + ': ' + o }; });
        V.showTip = S.tip && g.i === 0 && g.phase === 'q' && this.source !== 'cup' && !this.tut2 && !this.prof.tutDone;
      } else {
        var myT = g.turn === 0, fl2 = g.flash, fq = g.q || { q: '', opts: [] };
        V.fl = { topic: gt.name, text: fq.txt != null ? fq.txt : fq.q, hasText: fq.txt == null || !!fq.txt, noText: fq.txt === '' , srText: fq.q, hasImg: !!fq.img, img: fq.img || '', bg: fq.img ? "url('" + fq.img + "')" : 'none', alt: fq.alt || 'Photo for this question', cardCls: 'qcard floorq' + (fq.img ? (fq.txt ? ' photo' : ' photo solo') : ''), myTurn: myT, turnLabel: g.phase === 'over' ? (g.loser === 0 ? 'Your clock ran out' : this.pf(1).name + '’s clock ran out') : myT ? 'Your turn. Answer!' : this.pf(1).name + ' is answering…',
          hasFlash: !!fl2, flashCls: fl2 ? 'fflash ' + (fl2.ok ? 'ok' : 'no') : '', flashT: fl2 ? (fl2.ok ? (fl2.who === 0 ? 'Correct. Over to ' + this.pf(1).name : this.pf(1).name + ' got it. Your turn') : (fl2.who === 0 ? 'Wrong. −' + CFG.rules.floorPenalty + ' s' : this.pf(1).name + ' missed. −' + CFG.rules.floorPenalty + ' s')) : '',
          canPass: myT && g.phase === 'q', passLabel: 'Pass (−' + CFG.rules.floorPenalty + ' s)', rule: 'A right answer hands the clock to your opponent. Wrong or pass costs ' + CFG.rules.floorPenalty + ' s. First clock to zero loses.' };
        V.opts = fq.opts.map(function (o, i) { var cls = 'opt c-' + OPT_C[i]; if (fl2 && g.picked === i) cls += fl2.ok ? ' right' : ' wrong'; else if (!myT || fl2) cls += ' dim'; return { label: o, key: String(i + 1), cls: cls, shapeD: SHAPES[SHAPE_OF[OPT_C[i]]], i: i, go: self['answer' + i], dis: !myT || g.phase !== 'q', who: [], hasWho: false, aria: 'Answer ' + (i + 1) + ': ' + o }; });
      }
      V.meHasEmote = !!this.emo[0]; V.meEmote = this.emo[0] ? this.emo[0].text : '';
      V.hasResult = !!this.result;
      V.resVoltCls = 'res-volt ' + (this.result && this.result.w === 0 ? 'volt-wow win' : 'volt-think');
      if (this.result) {
        V.res = this.result; V.res.canDouble = !this.result.doubled && adsLeft > 0 && this.result.coins > 0; V.res.doubleLabel = 'Watch an ad for +' + this.result.coins + ' coins'; var FXV = this.fxView(P.eq.fx || 'confetti', this.result.w === 0 && m); V.hasConfetti = FXV.hasConfetti; V.confetti = FXV.confetti; V.fireworks = FXV.fireworks; V.hasFireworks = FXV.hasFireworks; V.coinsFx = FXV.coins; V.hasCoinsFx = FXV.hasCoins;
        V.res.notTut = !this.result.tutorial;
        var RS = this.result; RS.reported = RS.reported || {};
        V.rlog = (RS.log || []).slice().sort(function (a, b) { return (a.ok ? 1 : 0) - (b.ok ? 1 : 0); }).map(function (l) { return { q: l.q, a: l.a, mine: l.mine == null ? 'No answer' : l.mine, ok: !!l.ok, no: !l.ok, cls: 'rl' + (l.ok ? ' ok' : ' no'), pts: l.mp != null ? (l.mp ? '+' + l.mp + (l.dbl ? ' ×2' : '') : '0') : (l.ok ? '✓' : '✗'), reported: !!RS.reported[l.id], canReport: !RS.reported[l.id], report: function () { self.reportQ(l.id, l.q); } }; });
        V.hasRlog = V.rlog.length > 0; V.rlogTitle = (function () { var bad = (RS.log || []).filter(function (l) { return !l.ok; }).length; return bad ? 'Review answers (' + bad + ' wrong)' : 'Review answers'; })(); var sugg = (this.players || []).filter(function (pr) { return pr.kind === 'real' && !P.friends.some(function (f) { return f.name === pr.name; }); })[0];
        V.res.hasSuggest = !!sugg && !this.result.tutorial; if (sugg) { V.res.suggest = { name: sugg.name, look: sugg.look, avCls: sugg.av, text: 'You played with ' + sugg.name, add: function () { self.addFriend({ name: sugg.name, cc: (WORLD.filter(function (w) { return w.user === sugg.name; })[0] || {}).cc }); } }; }
        var CUx = this.cup, more = this.source === 'cup' && CUx && (CUx.stage === 'r1' || CUx.stage === 'final') && this.cupTable().winner < 0;
        V.resPrimaryLabel = this.source === 'tutorial' ? 'Play a real duel' : this.source === 'challenge' ? 'Back to Home' : this.source === 'online' ? 'Rematch' : this.source === 'cup' ? (more ? 'Next game' : 'View bracket') : 'Play again';
        V.hasResHome = this.source !== 'challenge'; V.resHomeLabel = this.source === 'cup' ? 'Back to the cup' : this.source === 'tutorial' ? 'Edit profile and topics' : 'Home';
      }
      V.hasRematch = !!this.rematch;
      if (this.rematch) V.rmList = this.rematch.list.map(function (it) { var pr = self.pf(it.p); return { name: pr.name, initial: pr.initial, avCls: pr.av, label: it.status === 'wait' ? 'Waiting…' : it.status === 'yes' ? 'Accepted' : 'Left. Finding someone new', cls: 'rm-st ' + it.status }; });
      V.showExit = !!S.exit;
    }
    this.attachFaces(V);
    return V;
  }
  lookFor(name) {
    var n = String(name || '').replace(/ \(you\)$/, '');
    if (n === this.prof.name) return this.prof.look;
    for (var i = 0; i < PERSONAS.length; i++) if (PERSONAS[i].name === n) return PERSONA_LOOK[PERSONAS[i].id];
    return lookFromSeed(n);
  }
  attachFaces(V) {
    var self = this, seen = [];
    var walk = function (o, d) {
      if (!o || typeof o !== 'object' || d > 6 || seen.indexOf(o) >= 0) return;
      seen.push(o);
      if (Array.isArray(o)) { o.forEach(function (x) { walk(x, d + 1); }); return; }
      if (o.avCls !== undefined && !o.face) o.face = o.avCls === 'av-search' || o.empty ? faceView(null) : faceView(o.look || self.lookFor(o.name));
      for (var k in o) if (k !== 'face' && o[k] && typeof o[k] === 'object' && !(o[k] instanceof Node)) walk(o[k], d + 1);
    };
    walk(V, 0);
  }
  seasonDaysLeft() { var dn = dayNum(this.now()); return 28 - (((dn - SEASON_EPOCH) % 28) + 28) % 28; }
  boardView(which, now) {
    var self = this, P = this.prof, wk = weekNum(now), r = TW.rng(wk * 13 + (which === 'world' ? 1 : which === 'slo' ? 2 : 3));
    var dow = new Date(now).getDay(), frac = (((dow + 6) % 7) + new Date(now).getHours() / 24 + 0.3) / 7;
    var mp = this.meProfile(), rows = [];
    var mk = function (name, flag, av, score) { return { name: name, flag: flag, hasFlag: !!flag, av: av, score: score }; };
    if (which === 'friends') (P.friends.length ? P.friends.map(function (f) { return f.name; }) : FRIEND_NAMES).forEach(function (n, i) { rows.push(mk(n, FLAGS.SI, AVS[(i + 2) % 8], Math.round((200 + r() * 1400) * frac))); });
    else if (which === 'slo') for (var i = 0; i < 24; i++) rows.push(mk(SLO_NAMES[i % SLO_NAMES.length], FLAGS.SI, AVS[i % 8], Math.round((300 + 2600 * Math.pow(r(), 1.6)) * frac)));
    else for (var j = 0; j < 24; j++) { var w = WORLD[(j * 7) % WORLD.length]; rows.push(mk(w.user, FLAGS[w.cc], AVS[j % 8], Math.round((500 + 4200 * Math.pow(r(), 1.8)) * frac))); }
    rows.push({ name: mp.name + ' (you)', flag: mp.flag, hasFlag: true, av: mp.av, score: P.week.score, me: true });
    rows.sort(function (a, b) { return b.score - a.score; });
    var meIdx = rows.findIndex(function (x) { return x.me; });
    var show = rows.slice(0, 10).map(function (x, k) { return Object.assign({ rank: k + 1 }, x); });
    if (meIdx >= 10) show.push(Object.assign({ rank: meIdx + 1 }, rows[meIdx]));
    var nextMon = new Date(now); nextMon.setHours(0, 0, 0, 0); nextMon.setDate(nextMon.getDate() + (((8 - nextMon.getDay()) % 7) || 7));
    return { resetIn: fmtLeft(nextMon - now),
      tabs: [['friends', 'Friends'], ['slo', 'Slovenia'], ['world', 'World']].map(function (t) { return { label: t[1], on: which === t[0], cls: 'seg-b' + (which === t[0] ? ' on' : ''), go: function () { if (which !== t[0]) self.load('board', 450); self.setState({ board: t[0] }); } }; }),
      rows: show.map(function (x) { return { rank: x.rank, name: x.name, initial: x.name.charAt(0).toUpperCase(), avCls: x.av, flag: x.flag, hasFlag: x.hasFlag, score: fmtNum(x.score) + ' pts', cls: 'brow' + (x.me ? ' me' : '') + (x.rank <= 3 ? ' top' + x.rank : '') }; }) };
  }
  hofView(now) {
    var P = this.prof, wk = weekNum(now), out = [], mine = {};
    P.hof.forEach(function (h) { mine[weekNum(h.dn * 864e5)] = h; });
    for (var i = 1; i <= 5; i++) {
      var w = wk - 7 * i + 5, r = TW.rng(w), h = mine[weekNum((w) * 864e5)];
      var d = new Date(w * 864e5), when = d.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].at(d.getUTCMonth());
      if (h) out.push({ when: when, name: h.me ? P.name + ' (you)' : h.name, initial: (h.me ? P.name : h.name).charAt(0).toUpperCase(), avCls: h.me ? AVS[P.av] : (h.av || AVS[2]), flag: h.me ? FLAGS[P.cc] : h.flag, hasFlag: true, cls: 'brow' + (h.me ? ' me' : '') });
      else { var x = WORLD[Math.floor(r() * WORLD.length)]; out.push({ when: when, name: x.user, initial: x.user.charAt(0), avCls: AVS[Math.floor(r() * 8)], flag: FLAGS[x.cc], hasFlag: true, cls: 'brow' }); }
    }
    return out;
  }
}

export default Component;
