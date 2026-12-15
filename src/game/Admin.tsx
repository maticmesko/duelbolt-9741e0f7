// @ts-nocheck
/* eslint-disable */
// Admin: ported 1:1 from the DUELBOLT prototype (admin.js). Same rules and numbers; do not "clean up".
import * as React from "react";
import { AdminView } from "./views";
import * as anet from "./adminNet";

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
var SLO_NAMES = ['luka_kranj', 'nikaa.lj', 'zan_x9', 'eva.mb', 'timbo_17', 'lanaa_k', 'jan_ce', 'zala.bled', 'maks_nm', 'ana_kp', 'galgal', 'ema.slo', 'nejc_vrh', 'pia_77', 'rok_ptuj', 'sara.lu', 'jaka_kr', 'tara.mb', 'miha_dol', 'lea_novo', 'urban_x', 'kaja.lj', 'domen_99', 'spela_m'];
var USERNAMES = { 'Aiko': 'aiko_rmx', 'Haruto': 'haru.dev', 'Jonas': 'jonas_kln', 'Lena': 'lena.lmn', 'Hugo': 'hugo404', 'Chloé': 'chloe_mtp', 'Matteo': 'matte0_rm', 'Giulia': 'giuliaa.v', 'Aoife': 'aoife_dub', 'Daan': 'daanplays', 'Lukas': 'lukas_wien', 'Zosia': 'zosia.k', 'Réka': 'reka_bp', 'Arthur': 'arthur_gnt', 'Oksana': 'oks_lviv', 'Bayu': 'bayu.jkt', 'Putri': 'putri_ayu', 'Rūta': 'ruta_vln', 'Mateo': 'mateo_lima', 'Ioana': 'ioana.cj', 'Chidi': 'chidi_lagos', 'Amara': 'amara.o', 'Valentina': 'vale_bog', 'Santiago': 'santi_med', 'Kristjan': 'kris_tln', 'Elena': 'elena_sf', 'Luka': 'lukaa_lj', 'Zala': 'zala.mb', 'Ivan': 'ivan_st', 'Marta': 'marta.bcn', 'Erik': 'erik_got', 'Milica': 'mici_ns' };
var BACKS = [
  { id: 'midnight', name: 'Midnight', price: 0 }, { id: 'sunset', name: 'Sunset', price: 300, lvl: 3 }, { id: 'mint', name: 'Mint Wave', price: 300 },
  { id: 'neon', name: 'Neon Grid', price: 450, lvl: 7 }, { id: 'gold', name: 'Gold Rush', price: 600, lvl: 12 }, { id: 'ember', name: 'Ember', special: 'Day-7 streak reward' },
  { id: 'friend', name: 'Friendship', special: 'Invite reward' }, { id: 's1', name: 'Season 1', special: 'Season pass · tier 5', anim: true },
  { id: 'flow', name: 'Aurora Flow', price: 900, anim: true }, { id: 'blaze', name: 'Blaze', price: 1100, anim: true }, { id: 'shine', name: 'Gold Shine', price: 1200, anim: true }, { id: 'holo', name: 'Hologram', special: 'Premium pass preview', locked: true }
];
var TABLES = [
  { id: 'midnight', name: 'Midnight', price: 0 }, { id: 'forest', name: 'Forest', price: 400, lvl: 5 }, { id: 'ocean', name: 'Deep Ocean', price: 500, lvl: 10 },
  { id: 'crimson', name: 'Crimson', price: 400, lvl: 15 }, { id: 'inferno', name: 'Inferno', special: 'Day-30 streak reward', anim: true }, { id: 'aurora', name: 'Aurora', special: 'Season pass · tier 10', anim: true },
  { id: 'snowfall', name: 'Snowfall', price: 1000, anim: true }, { id: 'galaxy', name: 'Galaxy', price: 1400, anim: true },
  { id: 'winter', name: 'Winter', special: 'Free in December' }, { id: 'summer', name: 'Summer', special: 'Free in June' }, { id: 'royal', name: 'Royal', special: 'Premium pass preview', locked: true }
];
var EMOTES = [
  { id: 'caught', t: 'Caught!' }, { id: 'haha', t: 'Haha' }, { id: 'oops', t: 'Oops' }, { id: 'gg', t: 'GG' }, { id: 'revenge', t: 'Revenge!' }, { id: 'rematch', t: 'Rematch?' },
  { id: 'nice', t: 'Nice one', price: 150, lvl: 4 }, { id: 'wow', t: 'Wow', price: 150, lvl: 8 }, { id: 'unlucky', t: 'Unlucky', price: 150 }, { id: 'gotcha', t: 'Gotcha', price: 150 },
  { id: 'close', t: 'So close', special: 'Season pass · tier 2' }, { id: 'boss', t: 'Boss move', special: 'Premium pass preview', locked: true }
];
var FXS = [{ id: 'confetti', name: 'Confetti', price: 0 }, { id: 'fireworks', name: 'Fireworks', price: 800, anim: true }, { id: 'goldrain', name: 'Gold Rain', price: 1000, anim: true }, { id: 'stars', name: 'Star Burst', special: 'Season pass · tier 8', anim: true }];
var QUEST_POOL = [
  { id: 'play3', t: 'Play 3 games', goal: 3, m: 'games', r: 60 }, { id: 'win1', t: 'Win a game', goal: 1, m: 'wins', r: 80 },
  { id: 'right15', t: 'Answer 15 questions right', goal: 15, m: 'correct', r: 70 }, { id: 'fast5', t: 'Answer 5 right in under 2 seconds', goal: 5, m: 'fast', r: 90 },
  { id: 'floor1', t: 'Play a Floor duel', goal: 1, m: 'floor', r: 80 }, { id: 'tune1', t: 'Play a Name That Tune game', goal: 1, m: 'tune', r: 80 },
  { id: 'topics2', t: 'Play 2 different topics', goal: 2, m: 'topics', r: 60 }, { id: 'perfect', t: 'Get every question right in a game', goal: 1, m: 'perfect', r: 150 },
  { id: 'b_play2', t: 'Play 2 games', goal: 2, m: 'games', r: 50, beg: true }, { id: 'b_right5', t: 'Answer 5 questions right', goal: 5, m: 'correct', r: 50, beg: true },
  { id: 'b_fast3', t: 'Answer 3 right in under 5 seconds', goal: 3, m: 'fast5', r: 60, beg: true }, { id: 'b_topics2', t: 'Try 2 different topics', goal: 2, m: 'topics', r: 50, beg: true }
];
var PERSONAS = [
  { id: 'avenger', name: 'Ada', title: 'The Professor', q: { skill: 0.8, speed: 5 }, t: { aggr: 0.6, rev: 0.95, hoard: 0.4, chaos: 0.3, chat: 0.7 } },
  { id: 'calc', name: 'Max', title: 'The Calculator', q: { skill: 0.74, speed: 4.4 }, t: { aggr: 0.4, rev: 0.25, hoard: 0.9, chaos: 0.1, chat: 0.3 } },
  { id: 'chaos', name: 'Ivy', title: 'Speed Demon', q: { skill: 0.58, speed: 2.3 }, t: { aggr: 0.9, rev: 0.5, hoard: 0.1, chaos: 0.95, chat: 0.85 } },
  { id: 'hoard', name: 'Rex', title: 'Lucky Guesser', q: { skill: 0.48, speed: 3.4 }, t: { aggr: 0.3, rev: 0.45, hoard: 1, chaos: 0.2, chat: 0.35 } },
  { id: 'prov', name: 'Zoe', title: 'The Provoker', q: { skill: 0.66, speed: 3.8 }, t: { aggr: 0.75, rev: 0.6, hoard: 0.5, chaos: 0.5, chat: 1 } }
];
var LEAGUES = [{ n: 'Bronze', min: 0, cls: 'lg-bronze', lvl: 'easy' }, { n: 'Silver', min: 100, cls: 'lg-silver', lvl: 'normal' }, { n: 'Gold', min: 250, cls: 'lg-gold', lvl: 'normal' }, { n: 'Diamond', min: 450, cls: 'lg-diamond', lvl: 'hard' }, { n: 'Genius', min: 700, cls: 'lg-twist', lvl: 'hard' }];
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
  announce: { on: false, text: '', kind: 'info' },
  beta: { inviteOnly: true }
};
var IMG_BLOB = {}; // canvas only
var IMG_BLOB_CANVAS = { 'cover_sample.png': '/_blob/3a83a0955ceb81fd6a8f949213f7b6c0', flag_be: '/_blob/4b64ae0b8775c93ffa9dd2f3d0716369', flag_br: '/_blob/e09400cfa969a2a1f83998f2303520b1', flag_de: '/_blob/9696357a0600da616fe495562da4c5ab', flag_fi: '/_blob/c5de1df8b1bd01f1af5985fe695a1b1c', flag_gr: '/_blob/888efc8101043504981f76a95dd1335a', flag_ie: '/_blob/5fb8008ce0ee56dcdb56f968ca2c4dfb', flag_it: '/_blob/ee155ff37ca1ab3c8c8c02e6c596a9e1', flag_jp: '/_blob/3ef65b1ad7d170d44093448a44561da6', flag_ng: '/_blob/3d26fec36535e760ba142faa8097418d', flag_nl: '/_blob/b7f8e3c44049d645dc8fa739c393d7a0', flag_no: '/_blob/c893c822cf0320b52844596f15da5232', flag_pl: '/_blob/3981fcd05f61aacbc66392dd60d2e317', flag_se: '/_blob/e15626504b45d6a5521436c2dc8988e4', flag_ua: '/_blob/76b24279f96219201c275e2c1d846f01' };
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

function rngA(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function hashA(str) { var h = 2166136261; str = String(str || ''); for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function getPath(o, p) { return p.split('.').reduce(function (a, k) { return a == null ? undefined : a[k]; }, o); }
function setPath(o, p, v) { var ks = p.split('.'), last = ks.pop(), t = ks.reduce(function (a, k) { if (a[k] == null || typeof a[k] !== 'object') a[k] = {}; return a[k]; }, o); t[last] = v; }
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function fmtN(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function ago(ms) { var m = Math.max(1, Math.round(ms / 60000)); return m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; }
function short(v) { v = v === undefined ? '-' : String(v); return v.length > 48 ? (v.indexOf('data:') === 0 ? '[image ' + Math.round(v.length * 0.75 / 1024) + ' KB]' : v.slice(0, 40) + '…') : v; }
function creative(text, sub, c1, c2, w, h) {
  try { var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var g = cv.getContext('2d'), gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; g.font = '900 ' + Math.round(h * (h < 200 ? 0.34 : 0.13)) + 'px system-ui,sans-serif'; g.textBaseline = 'middle'; g.fillText(text, w * 0.05, h * (h < 200 ? 0.5 : 0.42));
    if (sub && h >= 200) { g.font = '700 ' + Math.round(h * 0.06) + 'px system-ui,sans-serif'; g.globalAlpha = .85; g.fillText(sub, w * 0.05, h * 0.6); }
    return cv.toDataURL('image/jpeg', 0.8); } catch (e) { return ''; }
}
/* question length rules (measured on a 320 px phone and a 1440 px desktop) */
var LIM = { q: 90, qIdeal: 70, qPhoto: 60, qPhotoIdeal: 45, a: 40, aIdeal: 20, topic: 22, cat: 20 };
var QTYPES = [['text', 'Text'], ['photo_text', 'Photo + text'], ['photo', 'Photo only']];
var TCOLORS = [['coral', '#FF7A66'], ['teal', '#34D1BF'], ['amber', '#FFC447'], ['violet', '#AC8FFF'], ['sky', '#6FA8FF'], ['pink', '#FF8FC0']];
function imgUrlA(f) { if (!f) return ''; if (/^(data:|https?:|\/)/.test(f)) return f; var local = /^(localhost|127\.)/.test(location.hostname); return !local && typeof IMG_BLOB !== 'undefined' && IMG_BLOB[f] ? IMG_BLOB[f] : '/img/' + f + (/\.[a-z]+$/.test(f) ? '' : '.jpg'); }
function counter(n, ideal, max) { return { txt: n + ' / ' + max, cls: 'cnt' + (n > max ? ' over' : n > ideal ? ' warn' : '') }; }
var STOPW = ['the', 'which', 'what', 'who', 'whom', 'was', 'were', 'are', 'and', 'for', 'with', 'from', 'this', 'that', 'these', 'how', 'many', 'much', 'its', 'his', 'her', 'their', 'does', 'did', 'has', 'have', 'had', 'one', 'called', 'name', 'named', 'known', 'into', 'out', 'most', 'often', 'than', 'can', 'not', 'you', 'your', 'about', 'there', 'where', 'when', 'why'];
function normA(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
function toks(s) { var seen = {}, out = []; normA(s).split(' ').forEach(function (w) { if (w.length > 2 && STOPW.indexOf(w) < 0 && !seen[w]) { seen[w] = 1; out.push(w.length > 4 && w.charAt(w.length - 1) === 's' ? w.slice(0, -1) : w); } }); return out; }
function simQ(ta, aa, tb, ab) { if (!ta.length || !tb.length) return aa && aa === ab && !ta.length && !tb.length ? 0.9 : 0; var n = 0; ta.forEach(function (w) { if (tb.indexOf(w) >= 0) n++; }); var j = n / (ta.length + tb.length - n); if (aa && aa === ab) j += 0.25; return Math.min(1, j); }
function fmtD(t) { var d = new Date(t); return d.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] + ' ' + d.getFullYear(); }
function qValid(f, lim) { var ty = f.type || 'text', ql = String(f.q || '').trim().length;
  if (ty !== 'photo' && ql < 5) return 'Write the question (5+ characters).';
  if (ty === 'text' && ql > lim.q) return 'Question: ' + lim.q + ' characters max (it has ' + ql + ').';
  if (ty === 'photo_text' && ql > lim.qPhoto) return 'With a photo the question can be ' + lim.qPhoto + ' characters max (it has ' + ql + ').';
  if (ty !== 'text' && !f.img) return 'Add the photo.';
  if ([f.a, f.w1, f.w2, f.w3].some(function (x) { return String(x || '').trim().length > lim.a; })) return 'Answers: ' + lim.a + ' characters max each.';
  var ans = [f.a, f.w1, f.w2, f.w3].map(function (x) { return String(x || '').trim().toLowerCase(); }); if (ans.some(function (x) { return !x; })) return 'Fill in the right answer and three wrong ones.'; if (ans.some(function (x, i) { return ans.indexOf(x) !== i; })) return 'All four answers must be different.'; return ''; }
function splitRow(line, sep) { if (sep === '\t') return line.split('\t'); var out = [], cur = '', q = false; for (var i = 0; i < line.length; i++) { var c = line.charAt(i); if (q) { if (c === '"' && line.charAt(i + 1) === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; } else if (c === '"') q = true; else if (c === sep) { out.push(cur); cur = ''; } else cur += c; } out.push(cur); return out; }
var IMPORT_EXAMPLE = 'question\tright\twrong 1\twrong 2\twrong 3\tlevel\tphoto\nWhich planet has the most moons?\tSaturn\tJupiter\tUranus\tNeptune\t2\t\nWhat is the capital of Canada?\tOttawa\tToronto\tVancouver\tMontreal\t1\t';
function slug(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'topic'; }
function readImage(file, maxW, maxH, keepAlpha, cb) {
  if (!file) return; if (/svg/.test(file.type)) { var r0 = new FileReader(); r0.onload = function () { cb(r0.result, null); }; r0.readAsDataURL(file); return; }
  if (!/^image\//.test(file.type)) { cb(null, 'Pick an image (JPG, PNG, WebP or SVG).'); return; }
  var fr = new FileReader(); fr.onload = function () { var im = new Image(); im.onload = function () {
    var sc = Math.min(1, maxW / im.width, maxH / im.height), w = Math.round(im.width * sc), h = Math.round(im.height * sc), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var g = cv.getContext('2d'); if (!keepAlpha) { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); } g.drawImage(im, 0, 0, w, h);
    cb(keepAlpha ? cv.toDataURL('image/png') : cv.toDataURL('image/jpeg', 0.82), null, im.width, im.height);
  }; im.onerror = function () { cb(null, 'That file could not be read as an image.'); }; im.src = fr.result; }; fr.readAsDataURL(file);
}
var PLACES = [['inter', 'Interstitial'], ['banner', 'Banner'], ['both', 'Both']];
var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
var IC = {
  dash: 'M4 13h6V4H4zM14 20h6V11h-6zM4 20h6v-4H4zM14 7h6V4h-6z',
  players: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.8M18 14a6 6 0 0 1 3.5 6',
  reports: 'M5 21V4h11l-1.5 4L16 12H5',
  announce: 'M4 10v4h3l6 4V6L7 10H4zM17 8.5a5 5 0 0 1 0 7',
  rules: 'M7 4h10v16H7zM10 8h4M10 12h4M10 16h2',
  econ: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v10M9.5 9.5h3.8a1.8 1.8 0 0 1 0 3.5h-2.6a1.8 1.8 0 0 0 0 3.5H14.5',
  shop: 'M5 8h14l-1.2 12H6.2zM9 8V6.5a3 3 0 0 1 6 0V8',
  events: 'M5 6h14v14H5zM5 10h14M9 3.5V7M15 3.5V7', questions: 'M9.5 9a2.5 2.5 0 1 1 3.3 2.4c-.6.2-.8.7-.8 1.3v.8M12 16.5v.1M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', topics: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  quests: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2',
  leagues: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4',
  ads: 'M4 6h16v12H4zM10 9.5v5l4-2.5z',
  bots: 'M7 7h10v10H7zM10 3.5V7M14 3.5V7M10 17v3.5M14 17v3.5M3.5 10H7M3.5 14H7M17 10h3.5M17 14h3.5',
  beta: 'M8 15a4 4 0 1 1 3.9-5H21v3h-2.5v2.5h-3V13h-3.6A4 4 0 0 1 8 15z',
  audit: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  out: 'M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M9.5 16.5 5 12l4.5-4.5M5 12h10.5',
  search: 'M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15zM16 16l5 5',
  close: 'M6 6l12 12M18 6 6 18', reset: 'M4.5 12a7.5 7.5 0 0 1 13-5.1M18 3.5v4h-4M19.5 12a7.5 7.5 0 0 1-13 5.1M6 20.5v-4h4'
};
var NAV = [
  ['dash', 'Dashboard', 'all'], ['questions', 'Questions', 'all'], ['reports', 'Reports', 'all'], ['topics', 'Topics', 'admin'], ['players', 'Players', 'all'], ['announce', 'Announcements', 'all'],
  ['rules', 'Rules & timers', 'admin'], ['econ', 'Economy', 'admin'], ['shop', 'Shop', 'admin'], ['events', 'Events', 'admin'], ['quests', 'Quests', 'admin'], ['leagues', 'Leagues', 'admin'], ['ads', 'Ads', 'admin'], ['bots', 'Computer players', 'admin'], ['beta', 'Closed beta', 'admin'], ['audit', 'Audit log', 'all']
];
var SEC_TITLES = {
  dash: ['Dashboard', 'How DUELBOLT is doing today.'], questions: ['Questions', 'The question bank: edit, add, switch off. Accuracy shows what’s too easy or wrong.'], reports: ['Reports', 'Questions players flagged from the result screen.'],
  topics: ['Topics', 'Which topics are live, who sponsors them, and the topic of the day.'], players: ['Players', 'Find a player, check their account, grant coins or ban.'],
  announce: ['Announcements', 'A message on the Home screen for every player.'], rules: ['Rules & timers', 'Questions per duel, seconds, points and the Floor duel clock.'], econ: ['Economy', 'XP and coins for answers, wins, quests.'],
  shop: ['Shop', 'Prices and which items are on sale.'], quests: ['Quests', 'Which daily quests can appear and what they pay.'], events: ['Events', 'Speed Weekend, Saturday Quiz Cup and holiday tables.'],
  leagues: ['Leagues', 'League thresholds and league points per duel.'], ads: ['Ads', 'Your own sold campaigns first, then Google, then a house promo.'], bots: ['Computer players', 'How sharp the computer opponents are and who plays.'],
  beta: ['Closed beta', 'Who gets in while the game is invite-only.'],
  audit: ['Audit log', 'Every published change, newest first.']
};
var FORMS = {
  rules: [
    ['rules.rounds', 'Questions per duel', 'num', { min: 3, max: 15, unit: 'questions' }], ['rules.qSec', 'Seconds per question', 'num', { min: 5, max: 30, unit: 's' }],
    ['rules.audioSec', 'Seconds per tune (Name That Tune)', 'num', { min: 8, max: 40, unit: 's' }], ['rules.photoSec', 'Extra seconds for photo questions', 'num', { min: 0, max: 10, unit: 's' }], ['rules.minPts', 'Points for a right answer at the buzzer', 'num', { min: 0, max: 50, unit: 'pts' }],
    ['rules.maxPts', 'Points for an instant right answer', 'num', { min: 1, max: 100, unit: 'pts' }], ['rules.lastDouble', 'Last question counts double', 'bool', {}],
    ['rules.floorSec', 'Floor duel clock per player', 'num', { min: 10, max: 120, unit: 's' }], ['rules.floorPenalty', 'Floor duel: wrong answer or pass costs', 'num', { min: 0, max: 10, unit: 's' }],
    ['rules.revealMs', 'Time to show the right answer', 'num', { min: 600, max: 4000, step: 100, unit: 'ms' }], ['rules.exitLp', 'Leaving an online game', 'num', { min: 0, max: 50, unit: 'league pts' }]
  ],
  econ: [
    ['econ.startCoins', 'Coins for a new player', 'num', { min: 0, max: 5000, unit: 'coins' }], ['econ.xpBase', 'Finish bonus (game finished)', 'num', { min: 0, max: 500, unit: 'XP' }],
    ['econ.xpCorrect', 'Extra XP per right answer (on top of match score)', 'num', { min: 0, max: 100, unit: 'XP' }], ['econ.xpWin', 'Victory bonus', 'num', { min: 0, max: 500, unit: 'XP' }],
    ['econ.coinBase', 'Coins per game', 'num', { min: 0, max: 500, unit: 'coins' }], ['econ.coinWin', 'Extra coins for a win', 'num', { min: 0, max: 500, unit: 'coins' }],
    ['econ.perfectCoins', 'Bonus for a flawless game', 'num', { min: 0, max: 1000, unit: 'coins' }], ['econ.topicDayMult', 'Topic of the day XP multiplier', 'num', { min: 1, max: 5, unit: '×' }],
    ['econ.practicePct', 'XP vs computer', 'num', { min: 0, max: 100, unit: '% of online' }], ['econ.practiceCoinPct', 'Coins vs computer', 'num', { min: 0, max: 100, unit: '% of online' }],
    ['econ.questXp', 'XP per claimed quest', 'num', { min: 0, max: 500, unit: 'XP' }], ['econ.cupCoins', 'Cup champion coins', 'num', { min: 0, max: 10000, unit: 'coins' }],
    ['econ.cupXp', 'Cup champion XP', 'num', { min: 0, max: 5000, unit: 'XP' }]
  ],
  events: [
    ['events.chaos', 'Speed Weekend (Fri–Sun)', 'bool', {}], ['events.chaosTimer', 'Speed Weekend seconds per question', 'num', { min: 2, max: 10, unit: 's' }],
    ['events.chaosMult', 'Speed Weekend XP multiplier', 'num', { min: 1, max: 5, unit: '×' }], ['events.cup', 'Saturday Quiz Cup', 'bool', {}],
    ['events.cupDay', 'Cup day', 'sel', { opts: [[1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri'], [6, 'Sat'], [0, 'Sun']] }],
    ['events.cupStart', 'Cup opens', 'num', { min: 0, max: 23, unit: ':00' }], ['events.cupEnd', 'Cup closes', 'num', { min: 1, max: 24, unit: ':00' }],
    ['events.holidays', 'Holiday tables (December, Valentine’s week, June)', 'bool', {}]
  ],
  leagues: [
    ['leagues.silver', 'Silver from', 'num', { min: 1, max: 5000, unit: 'pts' }], ['leagues.gold', 'Gold from', 'num', { min: 1, max: 5000, unit: 'pts' }],
    ['leagues.diamond', 'Diamond from', 'num', { min: 1, max: 5000, unit: 'pts' }], ['leagues.twist', 'Genius from', 'num', { min: 1, max: 9000, unit: 'pts' }],
    ['leagues.win', 'Win', 'num', { min: 0, max: 200, unit: 'pts' }], ['leagues.second', 'Runner-up (3–4 player games)', 'num', { min: 0, max: 100, unit: 'pts' }],
    ['leagues.loss', 'Every other game (season progress, never minus)', 'num', { min: 0, max: 50, unit: 'pts' }], ['leagues.botHalf', 'Half points when 2+ computer players sit at the table', 'bool', {}]
  ],
  ads: [
    ['ads.enabled', 'Ad before a duel', 'bool', {}], ['ads.preSec', 'Length of the ad before a duel', 'num', { min: 0, max: 30, unit: 's' }], ['ads.postEvery', 'Ad before every', 'num', { min: 1, max: 10, unit: 'duels' }],
    ['ads.rewardSec', 'Reward ad length', 'num', { min: 3, max: 30, unit: 's' }], ['ads.rewardCoins', 'Reward ad pays', 'num', { min: 0, max: 1000, unit: 'coins' }],
    ['ads.rewardPerDay', 'Reward ads per day', 'num', { min: 0, max: 20, unit: 'per player' }],
    ['ads.banner', 'Banner on the Home screen', 'bool', {}], ['ads.house', 'House promo when nothing else fills', 'bool', { help: 'Last step of the waterfall: the slot is never empty.' }],
    ['ads.net.on', 'Google ads fill when no campaign runs', 'bool', { help: 'H5 Games Ads for interstitial and reward, AdSense for the banner. AdMob in the store apps.' }],
    ['ads.net.test', 'Google test mode', 'bool', { help: 'Test ads only: no revenue, no risk of invalid clicks. Turn off after Google approves the site.' }],
    ['ads.net.npa', 'Non-personalised ads only', 'bool', { help: 'Use for players under 16 or without consent. Lower eCPM.' }],
    ['ads.net.pubId', 'Publisher ID', 'line', { max: 40, ph: 'ca-pub-…' }], ['ads.net.inter', 'Interstitial slot ID', 'line', { max: 40, ph: 'e.g. 1234567890' }],
    ['ads.net.reward', 'Reward slot ID', 'line', { max: 40, ph: 'e.g. 1234567890' }], ['ads.net.banner', 'Banner slot ID', 'line', { max: 40, ph: 'e.g. 1234567890' }]
  ],
  bots: [
    ['bots.chat', 'Reactions from computer players', 'bool', {}], ['bots.skillAdj', 'Accuracy adjustment for all computer players', 'num', { min: -30, max: 30, unit: '% points', help: 'Negative makes them easier. Matching already picks an opponent near the player’s topic level.' }]
  ],
  beta: [
    ['beta.inviteOnly', 'Invite only', 'bool', { help: 'While on, new players need an invite code after the consent window.' }]
  ],
  announce: [
    ['announce.on', 'Show the announcement', 'bool', {}],
    ['announce.kind', 'Style', 'sel', { opts: [['info', 'Info'], ['warn', 'Warning'], ['event', 'Event']] }],
    ['announce.text', 'Message', 'text', { max: 140 }]
  ]
};
var LIVE = false, QSTAT = {}; // LIVE: signed in on the real backend (hand-added; previews stay on the sample data)
var REASONS = { wrong: 'The answer is wrong', unclear: 'Question is unclear', typo: 'Typo or spelling', offensive: 'Offensive', outdated: 'Out of date', photo: 'Photo problem', other: 'Other' };
function accOf(id, d) { if (LIVE) { var qs = QSTAT[id]; return qs && qs.plays ? Math.round(100 * qs.rights / qs.plays) : null; } var r = rngA(hashA(id)); return Math.max(4, Math.min(98, Math.round(100 - d * 22 - r() * 25 + 10))); }

class Component extends React.Component {
  render() { return React.createElement(AdminView, { V: this.renderVals() }); }
  constructor(props) {
    super(props);
    var self = this, pv = props && props.preview;
    this.preview = pv && pv !== 'live' ? pv : null;
    var store = { cfg: {}, log: [], players: {}, reports: {} };
    this.store = store;
    var saved = deepMerge(CFG_DEFAULTS, store.cfg);
    var sess = null;
    if (this.preview && this.preview !== 'login') sess = { role: (props && props.role) || 'admin', name: (props && props.role) === 'mod' ? 'Moderator' : 'Matic' };
    this.state = { boot: !this.preview, noAccess: false, busy: false, bcode: '', bmax: 50, sess: sess, sec: this.preview && this.preview !== 'login' ? this.preview : 'dash', saved: saved, draft: clone(saved), email: '', pass: '', loginErr: '', q: '', filter: 'all', sel: null, camp: null, qt: 'movies', qsel: null, qf: null, qfilter: 'all', grant: 100, toast: '', toastK: 0, v: 0 };
    if (this.preview === 'players') this.state.sel = 'chloe_mtp';
    if (this.preview === 'rules') { this.state.draft.rules.qSec = 8; }
    if (this.preview === 'ads') {
      var t0 = new Date(), iso = function (d) { var x = new Date(t0.getTime() + d * 864e5); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); };
      this.state.saved.ads.campaigns = this.state.draft.ads.campaigns = [
        { id: 'c1', adv: 'Pizzeria Foculus', name: 'Late-night slice', place: 'inter', img: creative('2 for 1 after 22:00', 'Pizzeria Foculus · Ljubljana', '#FF7A66', '#6C3BFF', 1280, 720), url: 'https://example.com/pizza', cta: 'Order now', from: iso(-6), to: iso(20), cap: 4000, perUser: 2, cc: 'SI', weight: 3, on: true },
        { id: 'c2', adv: 'Radio 1', name: 'Morning show banner', place: 'banner', img: creative('Radio 1 · every morning', '', '#1A2156', '#34D1BF', 640, 100), url: 'https://example.com/radio', cta: 'Listen', from: iso(-2), to: iso(30), cap: 0, perUser: 0, cc: 'SI, HR', weight: 1, on: true },
        { id: 'c3', adv: 'Board Game Café', name: 'Christmas tournament', place: 'both', img: creative('Christmas quiz night', 'Board Game Café · 20 Dec', '#FFC447', '#FF4F79', 1280, 720), url: 'https://example.com/cafe', cta: 'Book a table', from: iso(40), to: iso(57), cap: 2000, perUser: 1, cc: '', weight: 2, on: true }];
      this.state.camp = 0;
    }
    if (this.preview === 'newtopic') { this.state.sec = 'topics'; var cv0 = imgUrlA('cover_sample.png'); this.state.draft.topics.custom = [{ id: 'c-slovenian-rock', name: 'Slovenian Rock', cat: 'Music', color: 'amber', cover: cv0, desc: 'Legends of Slovenian rock' }]; this.state.tf = { id: '', name: 'Ljubljana Nights', cat: 'Culture', color: 'violet', cover: cv0, desc: '' }; }
    if (this.preview === 'qphoto') { this.state.sec = 'questions'; this.state.qt = 'flags'; this.state.qsel = 'flags-20'; var fq = TOPICS.filter(function (t) { return t.id === 'flags'; })[0].q[20]; this.state.qf = { q: fq[0], a: fq[1], w1: fq[2], w2: fq[3], w3: fq[4], d: fq[5], type: fq[6].type, img: fq[6].img, alt: fq[6].alt, imgUrl: '' }; }
    if (this.preview === 'qedit') { this.state.sec = 'questions'; this.state.qt = 'movies'; this.state.qsel = 'movies-3'; var oq = TOPICS[7].q[3]; this.state.qf = { q: oq[0], a: oq[1], w1: oq[2], w2: oq[3], w3: oq[4], d: oq[5] };  var dd = Date.now(); this.store.qmeta = { 'movies-3': { checked: dd - 40 * 864e5, by: 'Matic', hist: [{ t: dd - 40 * 864e5, who: 'Matic', what: 'Marked as checked' }, { t: dd - 41 * 864e5, who: 'Moderator', what: 'Edited: question' }, { t: dd - 220 * 864e5, who: 'Matic', what: 'Imported' }] }, 'movies-0': { checked: dd - 3 * 864e5, by: 'Matic', hist: [] }, 'movies-1': { checked: dd - 240 * 864e5, by: 'Matic', hist: [] } }; }
    if (this.preview === 'import') { this.state.sec = 'questions'; this.state.qt = 'movies'; this.state.imp = { similar: false, text: 'question\tright\twrong 1\twrong 2\twrong 3\tlevel\nWho directed the film Jurassic Park?\tSteven Spielberg\tJames Cameron\tRidley Scott\tGeorge Lucas\t1\nWhich film won Best Picture in 1998?\tTitanic\tGladiator\tFargo\tAmistad\t2\nWho voices Woody in Toy Story?\tTom Hanks\tTim Allen\tBilly Crystal\tJohn Goodman\t1\nWhat colour is the Hulk?\tGreen\tRed\tBlue\tGreen\t1\nWhich film features the ship Nostromo?\tAlien\tAliens\tSolaris\tSunshine\t3\nWhich film features the ship Nostromo?\tAlien\tAliens\tSolaris\tSunshine\t3' }; }
    if (this.preview === 'topics') { this.state.draft.topics.sponsor = { pop: { name: 'Radio 1' }, food: { name: 'Pizzeria Foculus' } }; this.state.saved.topics.sponsor = clone(this.state.draft.topics.sponsor); }
    if (this.preview === 'announce') { this.state.draft.announce = { on: true, kind: 'event', text: 'Saturday Night Cup tonight at 20:00: 500 coins for the champion!' }; }
    ['login', 'logout', 'onEmail', 'onPass', 'loginKey', 'togglePass', 'fieldVal', 'publish', 'discard', 'resetSection', 'onQ', 'closeSel', 'onGrant', 'doGrant', 'toggleBan', 'toggleMute', 'resetName', 'newCamp', 'closeCamp', 'delCamp', 'onImg', 'sampleImg', 'exportCsv', 'newQ', 'closeQ', 'saveQ', 'revertQ', 'newTopic', 'closeTopic', 'saveTopic', 'onCover', 'onQImg', 'useQImgUrl', 'markChecked', 'openImport', 'closeImport', 'impExample', 'impApply', 'addBeta', 'onBcode', 'onBmax'].forEach(function (k) { self[k] = self[k].bind(self); });
  }
  componentDidMount() { if (!this.preview) this.netInit(); }
  persist() { /* nothing is kept in this browser: the backend is the store */ }
  isAdmin() { return this.state.sess && this.state.sess.role === 'admin'; }
  toast(t) { var self = this, k = this.state.toastK + 1; this.setState({ toast: t, toastK: k }); setTimeout(function () { if (self.state.toastK === k) self.setState({ toast: '' }); }, 2600); }
  logEntry(what, action) { this.store.log.unshift({ t: Date.now(), who: this.state.sess ? this.state.sess.name : '?', role: this.state.sess ? this.state.sess.role : '', what: what }); this.store.log = this.store.log.slice(0, 200); this.persist(); if (LIVE) anet.audit(action || 'admin', { who: this.state.sess ? this.state.sess.name : '?', role: this.state.sess ? this.state.sess.role : '', what: what }).catch(function () { }); }

  /* auth */
  onEmail(e) { this.setState({ email: e.target.value, loginErr: '' }); }
  onPass(e) { this.setState({ pass: e.target.value, loginErr: '' }); }
  fieldVal(id, fb) { try { var el = document.getElementById(id); if (el && el.value != null && el.value !== '') return el.value; } catch (e) { } return fb; }
  loginKey(e) { if (e && (e.key === 'Enter' || e.keyCode === 13)) { if (e.preventDefault) e.preventDefault(); this.login(); } }
  togglePass() { this.setState({ showPass: !this.state.showPass }); }
  login(e) {
    if (e && e.preventDefault) e.preventDefault();
    var S = this.state, self = this, em = String(this.fieldVal('adm-email', S.email) || '').trim().toLowerCase(), pw = String(this.fieldVal('adm-pass', S.pass) || '');
    if (!em || !pw) { this.setState({ loginErr: !em ? 'Enter your email.' : 'Enter your password.' }); return; }
    if (this.preview || S.busy) return;
    this.setState({ email: em, busy: true, loginErr: '' });
    anet.signIn(em, pw).then(function (u) { if (u === 'noaccess') { self.setState({ busy: false, noAccess: true, pass: '' }); return; } self.netEnter(u, true); }, function (err) { self.setState({ busy: false, loginErr: (err && err.message) || 'Could not sign in. Try again.' }); });
  }
  logout() {
    var S = this.state, was = LIVE && S.sess ? anet.audit('auth', { who: S.sess.name, role: S.sess.role, what: 'Signed out' }) : Promise.resolve();
    LIVE = false; this.setState({ sess: null, pass: '', noAccess: false, sel: null });
    if (!this.preview) was.catch(function () { }).then(function () { return anet.signOut(); });
  }

  /* backend (hand-added: the prototype kept all of this in localStorage) */
  netErr(e) { this.setState({ busy: false }); this.toast((e && e.message) || 'Something went wrong. Try again.'); }
  netInit() {
    var self = this; if (this._init) return; this._init = true; // the dev preview mounts twice
    anet.current().then(function (u) { if (u === 'none') { self.setState({ boot: false }); return; } if (u === 'noaccess') { self.setState({ boot: false, noAccess: true }); return; } self.netEnter(u, false); },
      function (e) { self.setState({ boot: false, loginErr: (e && e.message) || '' }); });
  }
  netEnter(u, fresh) {
    var self = this; this.uid = u.uid;
    anet.loadAll(u.role === 'admin').then(function (d) {
      var sess = { role: u.role, name: u.name };
      self.netApply(d, sess);
      self.setState({ boot: false, busy: false, noAccess: false, sess: sess, sec: 'dash', pass: '', showPass: false, loginErr: '' }, function () { if (fresh) self.logEntry('Signed in', 'auth'); });
    }, function (e) { self.setState({ boot: false, busy: false, loginErr: (e && e.message) || 'Could not load the admin. Try again.' }); });
  }
  netLeague(lp, L) { return lp >= L.twist ? 'Genius' : lp >= L.diamond ? 'Diamond' : lp >= L.gold ? 'Gold' : lp >= L.silver ? 'Silver' : 'Bronze'; }
  netPlayerRows(list, L) {
    var self = this, by = this.reportsBy || {};
    return (list || []).map(function (p) { var st = p.stats || {};
      return { id: p.id, name: p.username || 'no name · ' + String(p.id).slice(0, 6), cc: p.country, level: p.level, league: self.netLeague(p.league_points || 0, L), coins: p.coins || 0, games: st.games || 0, wins: st.wins || 0,
        joined: Date.parse(p.created_at), last: Date.parse(p.last_seen_at), banned: !!p.banned, muted: !!p.muted, reports: by[p.id] || 0, real: false, bot: !!p.is_bot, under15: !!p.under15 }; });
  }
  netApply(d, sess) {
    var cfg = d.cfg || {}, custom = {}, off = {}, qoff = {}, M = {}, byT = {}, qTopic = {}, qText = {}, who = d.who || {}, self = this;
    LIVE = true; QSTAT = {};
    ((cfg.topics && cfg.topics.custom) || []).forEach(function (c) { custom[c.id] = 1; });
    var num = function (id) { var m = /-(\d+)$/.exec(id); return m ? +m[1] : 1e9; };
    d.questions.slice().sort(function (a, b) { return num(a.id) - num(b.id) || (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0) || (a.id < b.id ? -1 : 1); }).forEach(function (q) {
      var a = [q.question, q.right_answer, q.wrong1, q.wrong2, q.wrong3, q.level]; if (q.photo_url) a.push({ type: q.photo_type || 'photo_text', img: q.photo_url, alt: q.photo_alt || '' }); a.id = q.id;
      (byT[q.topic_id] = byT[q.topic_id] || []).push(a); if (!q.active) qoff[q.id] = true; qTopic[q.id] = q.topic_id; qText[q.id] = q.question || '(photo only)';
      QSTAT[q.id] = { plays: q.plays || 0, rights: q.rights || 0 }; M[q.id] = { checked: q.checked_at ? Date.parse(q.checked_at) : 0, by: '', hist: [] };
    });
    this.dbTopics = {};
    TOPICS = d.topics.map(function (t) { var o = { id: t.id, name: t.name, cat: t.category, hue: t.hue, ic: t.icon, audio: !!t.audio, q: byT[t.id] || [] }; if (custom[t.id]) o.custom = true; if (!t.active) off[t.id] = true; self.dbTopics[t.id] = 1; return o; });
    var saved = deepMerge(CFG_DEFAULTS, cfg);
    saved.topics.off = Object.assign({}, saved.topics.off, off);
    saved.questions = { off: qoff, edit: {}, add: {} };
    saved.botp = {}; this.botInfo = {};
    (d.bots || []).forEach(function (b) { var p = who[b.profile_id] || {}; saved.botp[b.profile_id] = { active: !!b.active, skill: b.skill, speed: b.speed, activity: b.activity, fav: (b.fav_topics || []).join(', ') }; self.botInfo[b.profile_id] = { name: p.username || b.persona || 'Computer player', kind: b.kind, cc: p.country || '', level: p.level || 1 }; });
    saved.betaCodes = {};
    (d.beta || []).forEach(function (c) { saved.betaCodes[c.code] = { max: c.max_uses, uses: c.uses, note: c.note || '' }; });
    this.store = { cfg: {}, players: {}, reports: {}, qmeta: M,
      log: (d.audit || []).filter(function (l) { return l.detail && l.detail.what; }).map(function (l) { return { t: Date.parse(l.at), who: l.detail.who || 'Staff', role: l.detail.role || '', what: l.detail.what }; }) };
    var groups = {}, list = []; this.reportsBy = {};
    (d.reports || []).forEach(function (r) { var k = (r.question_id || 'x') + '|' + r.reason + '|' + r.status, g = groups[k]; if (r.profile_id) self.reportsBy[r.profile_id] = (self.reportsBy[r.profile_id] || 0) + 1;
      if (!g) { g = groups[k] = { id: k, ids: [], qid: r.question_id || '', tid: qTopic[r.question_id] || '', q: qText[r.question_id] || '(question deleted)', reason: REASONS[r.reason] || r.reason, by: (who[r.profile_id] || {}).username || 'a player', t: Date.parse(r.created_at), real: false, status: r.status, n: 0 }; list.push(g); }
      g.ids.push(r.id); g.n++; });
    this.reports = list;
    var ads = {}; (d.adStats || []).forEach(function (a) { var x = ads[a.campaign_id] = ads[a.campaign_id] || { d: {}, clk: {} }; x.d[a.day] = a.imps; x.clk[a.day] = a.clicks; });
    this.ads = ads; this.dash = d.dash || {}; this.rawPlayers = d.players || []; this.players = this.netPlayerRows(this.rawPlayers, saved.leagues);
    this._qi = null;
    var qt = this.state.qt; if (!TOPICS.some(function (t) { return t.id === qt; })) qt = TOPICS.length ? TOPICS[0].id : qt;
    this.setState({ saved: saved, draft: clone(saved), qt: qt });
  }
  netSel() { var n = this.state.sel; return (this.players || []).filter(function (p) { return p.name === n; })[0]; }
  netPlayers(q) { var self = this; return anet.loadPlayers(q == null ? this.state.q.trim() : q).then(function (list) { self.rawPlayers = list; self.players = self.netPlayerRows(list, self.state.saved.leagues); self.setState({ v: self.state.v + 1 }); }); }
  netPlayersSoon(q) { var self = this; clearTimeout(this._pq); this._pq = setTimeout(function () { self.netPlayers(q.trim()).catch(function (e) { self.netErr(e); }); }, 350); }
  netPlayer(patch, what, toastText, close) {
    var self = this, p = this.netSel(); if (!p) return;
    if (p.bot && !patch.resetName) { this.toast('Computer players have no coins, mutes or bans. Bench them under Computer players.'); return; }
    anet.setPlayer(p.id, patch).then(function () { self.logEntry(what, 'player'); return self.netPlayers(); }).then(function () { if (close) self.setState({ sel: null }); if (toastText) self.toast(toastText); }, function (e) { self.netErr(e); });
  }
  netReport(rep, what) {
    var self = this;
    anet.setReports(rep.ids, what === 'dismissed' ? 'dismissed' : 'fixed').then(function () {
      rep.status = what; self.logEntry('Report on ' + (rep.qid || 'a deleted question') + ' (' + rep.reason + '): ' + what, 'report');
      if (what === 'disabled' && rep.qid) { var off = clone(self.state.draft.questions.off); off[rep.qid] = true; self.setDraft('questions.off', off); self.toast('Question switched off in the draft: publish to apply.'); }
      else self.setState({ v: self.state.v + 1 });
    }, function (e) { self.netErr(e); });
  }
  netChecked(id) {
    var self = this, now = Date.now();
    anet.updateQuestion(id, { checked_at: new Date(now).toISOString() }).then(function () { var m = self.store.qmeta[id] = self.store.qmeta[id] || { hist: [] }; m.checked = now; m.by = self.state.sess ? self.state.sess.name : ''; self.netHist(id); self.toast('Marked as checked today.'); }, function (e) { self.netErr(e); });
  }
  netHist(id) {
    var self = this; if (/-n\d+$/.test(id)) return;
    anet.history(id).then(function (rows) {
      var m = self.store.qmeta[id] = self.store.qmeta[id] || { hist: [] }, me = self.state.sess ? self.state.sess.name : 'Staff';
      m.hist = rows.map(function (h) { var b = h.before || {}, a = h.after, ch = [], what;
        if (!a) what = 'Deleted';
        else { if (b.question !== a.question) ch.push('question'); if (b.right_answer !== a.right_answer) ch.push('right answer'); if ([b.wrong1, b.wrong2, b.wrong3].join('|') !== [a.wrong1, a.wrong2, a.wrong3].join('|')) ch.push('wrong answers'); if (b.level !== a.level) ch.push('level'); if ((b.photo_url || '') !== (a.photo_url || '')) ch.push('photo');
          what = ch.length ? 'Edited: ' + ch.join(', ') : b.active !== a.active ? (a.active ? 'Switched on' : 'Switched off') : b.checked_at !== a.checked_at ? 'Marked as checked' : 'Saved';
          if (ch.length && b.active !== a.active) what += a.active ? ' · switched on' : ' · switched off'; }
        return { t: Date.parse(h.changed_at), who: h.changed_by === self.uid ? me : 'Staff', what: what }; });
      self.setState({ v: (self.state.v || 0) + 1 });
    }, function () { });
  }
  netPublish() {
    var ds = this.diffs(), self = this, S = this.state, sv = S.saved, admin = this.isAdmin();
    if (!ds.length || S.busy) return;
    if (!admin && ds.some(function (x) { return !/^questions\./.test(x.path); })) { this.toast('Only an admin can publish settings. Discard those changes to publish your question edits.'); return; }
    this.setState({ busy: true }); this.toast('Publishing…');
    var d = clone(S.draft), now = new Date().toISOString(), jobs = [], logs = [];
    var up = function (o, k, folder) { if (o && typeof o[k] === 'string' && /^data:image\/(jpeg|png|webp)/.test(o[k])) jobs.push(anet.upload(o[k], folder).then(function (u) { o[k] = u; })); };
    (d.ads.campaigns || []).forEach(function (c) { up(c, 'img', 'ads'); });
    ((d.topics && d.topics.custom) || []).forEach(function (c) { up(c, 'cover', 'covers'); });
    Object.keys(d.questions.edit).forEach(function (id) { up(d.questions.edit[id][6], 'img', 'q'); });
    Object.keys(d.questions.add).forEach(function (tid) { (d.questions.add[tid] || []).forEach(function (q) { up(q, 'img', 'q'); }); });
    Promise.all(jobs).then(function () {
      var ops = { cfg: null, topicUpserts: [], topicUpdates: [], topicDeletes: [], qUpdates: [], qInserts: [], botUpdates: [], betaUpserts: [], betaDeletes: [] };
      var tname = function (tid) { var t = self.allT().filter(function (x) { return x.id === tid; })[0]; return t ? t.name : tid; };
      // questions: edits, on/off, new ones
      var qU = {}, patchOf = function (id) { return qU[id] = qU[id] || {}; };
      Object.keys(d.questions.edit).forEach(function (id) { var e = d.questions.edit[id], m = e[6] && e[6].img ? e[6] : null;
        Object.assign(patchOf(id), { question: e[0] || '', right_answer: e[1], wrong1: e[2], wrong2: e[3], wrong3: e[4], level: e[5], photo_url: m ? m.img : null, photo_type: m ? (m.type === 'photo' ? 'photo' : 'photo_text') : null, photo_alt: m && m.alt ? m.alt : null, checked_at: now }); });
      Object.keys(Object.assign({}, sv.questions.off, d.questions.off)).forEach(function (id) { if (!!sv.questions.off[id] !== !!d.questions.off[id]) patchOf(id).active = !d.questions.off[id]; });
      Object.keys(qU).forEach(function (id) { ops.qUpdates.push({ id: id, patch: qU[id] }); });
      Object.keys(d.questions.add).forEach(function (tid) { var cnt = 0;
        (d.questions.add[tid] || []).forEach(function (q) { if (!q.q && !q.a && !q.img) return; var ty = q.img ? (q.type === 'photo' ? 'photo' : 'photo_text') : 'text';
          if (qValid({ q: q.q, a: q.a, w1: q.w1, w2: q.w2, w3: q.w3, d: q.d, type: ty, img: q.img }, LIM)) return;
          ops.qInserts.push({ topic_id: tid, question: q.q || '', right_answer: q.a, wrong1: q.w1, wrong2: q.w2, wrong3: q.w3, level: q.d || 2, photo_url: q.img || null, photo_type: q.img ? ty : null, photo_alt: q.alt || null, active: !q.off, checked_at: now }); cnt++; });
        if (cnt) logs.push([(cnt === 1 ? 'Added 1 question to ' : 'Imported ' + cnt + ' questions into ') + tname(tid), cnt === 1 ? 'publish' : 'import']); });
      // topics: your own topics, on/off, sponsor
      var svC = {}, dC = {}, extra = 0;
      (sv.topics.custom || []).forEach(function (c) { svC[c.id] = c; }); (d.topics.custom || []).forEach(function (c) { dC[c.id] = c; });
      Object.keys(dC).forEach(function (id) { var c = dC[id]; if (self.dbTopics[id] && JSON.stringify(c) === JSON.stringify(svC[id]) && !!sv.topics.off[id] === !!d.topics.off[id]) return;
        var row = { id: id, name: c.name, category: c.cat, hue: c.color || 'coral', icon: 'bulb', cover_url: c.cover || null, active: !d.topics.off[id] }; if (!self.dbTopics[id]) row.sort = 1000 + TOPICS.length + extra++;
        ops.topicUpserts.push(row); if (!svC[id]) logs.push(['Topic “' + c.name + '” added', 'publish']); });
      Object.keys(svC).forEach(function (id) { if (dC[id]) return; if (self.dbTopics[id]) ops.topicDeletes.push(id); logs.push(['Topic “' + svC[id].name + '” deleted with its questions', 'delete']); });
      Object.keys(self.dbTopics).forEach(function (id) { if (dC[id] || svC[id]) return; var p = {}, a = (sv.topics.sponsor[id] || {}).name || null, b = (d.topics.sponsor[id] || {}).name || null;
        if (!!sv.topics.off[id] !== !!d.topics.off[id]) p.active = !d.topics.off[id]; if (a !== b) p.sponsor = b; if (Object.keys(p).length) ops.topicUpdates.push({ id: id, patch: p }); });
      // computer players and invite codes
      Object.keys(d.botp || {}).forEach(function (id) { var b = d.botp[id]; if (JSON.stringify(b) === JSON.stringify((sv.botp || {})[id])) return;
        ops.botUpdates.push({ id: id, patch: { active: !!b.active, skill: b.skill, speed: b.speed, activity: b.activity, fav_topics: String(b.fav || '').split(/[\s,]+/).filter(Boolean) } }); logs.push(['Computer player ' + ((self.botInfo[id] || {}).name || id) + ' changed', 'publish']); });
      Object.keys(d.betaCodes || {}).forEach(function (c) { var x = d.betaCodes[c], o = (sv.betaCodes || {})[c]; if (o && o.max === x.max && o.note === x.note) return;
        ops.betaUpserts.push({ code: c, max_uses: x.max, note: x.note || null }); logs.push(['Invite code ' + c + (o ? ' changed: ' + x.max + ' uses' : ' added: ' + x.max + ' uses'), 'publish']); });
      Object.keys(sv.betaCodes || {}).forEach(function (c) { if ((d.betaCodes || {})[c]) return; ops.betaDeletes.push(c); logs.push(['Invite code ' + c + ' deleted', 'delete']); });
      // settings
      var skip = /^(questions|botp|betaCodes|topics\.custom)\./, qlog = {};
      if (ds.some(function (x) { return !/^(questions|botp|betaCodes)\./.test(x.path); })) { ops.cfg = clone(d); delete ops.cfg.questions; delete ops.cfg.botp; delete ops.cfg.betaCodes; }
      ds.forEach(function (x) { var m = /^questions\.(edit|off)\.([^.]+)/.exec(x.path); if (m) { qlog[m[2]] = m[1] === 'off' ? (x.to ? 'switched off' : 'switched on') : 'edited'; return; } if (!skip.test(x.path) && !/^ads\.campaigns\./.test(x.path)) logs.push([x.path + ': ' + short(x.from) + ' → ' + short(x.to), 'publish']); });
      Object.keys(qlog).forEach(function (k) { logs.push(['Question ' + k + ' ' + qlog[k], 'publish']); });
      var oc = sv.ads.campaigns || [], nc = d.ads.campaigns || [], byId = function (a, id) { return a.filter(function (c) { return c.id === id; })[0]; };
      nc.forEach(function (c) { var o = byId(oc, c.id); if (!o) { logs.push(['Campaign “' + c.name + '” added' + (c.on ? ' and running' : ' (paused)'), 'publish']); return; } var ch = Object.keys(c).filter(function (k) { return c[k] !== o[k]; }); if (ch.length) logs.push(['Campaign “' + c.name + '” changed: ' + ch.join(', '), 'publish']); });
      oc.forEach(function (c) { if (!byId(nc, c.id)) logs.push(['Campaign “' + c.name + '” removed', 'delete']); });
      return anet.publish(ops);
    }).then(function () { logs.forEach(function (l) { self.logEntry(l[0], l[1]); }); var log = self.store.log; return anet.loadAll(admin).then(function (data) { self.netApply(data); self.store.log = log; }); })
      .then(function () { self.setState({ busy: false, qsel: null, qf: null, camp: null, tf: null }); self.toast('Published ' + ds.length + (ds.length === 1 ? ' change' : ' changes') + ': players get them on their next game load.'); }, function (e) { self.netErr(e); });
  }
  netDash(V) {
    var X = this.dash || {}, days = X.days || [], mx = 1, n = function (v) { return Number(v) || 0; }, pct = function (a, b) { return b ? Math.round(100 * a / b) : 0; };
    var last = days.length ? days[days.length - 1] : {}, seen = Math.max(n(X.seen_today), n(last.players)), wk = days.length > 7 ? n(days[days.length - 8].players) : 0, duels = n(last.duels), ans = n(X.answers_today);
    var r1 = pct(n(X.d1_back), n(X.d1_base)), r7 = pct(n(X.d7_back), n(X.d7_base));
    days.forEach(function (x) { mx = Math.max(mx, n(x.players)); });
    V.kpis = [
      { k: 'Daily players', v: fmtN(seen), d: wk ? (seen >= wk ? '+' : '') + Math.round((seen / wk - 1) * 100) + '% vs last week' : fmtN(n(X.players_total)) + ' players in total', up: !wk || seen >= wk },
      { k: 'Duels today', v: fmtN(duels), d: seen && duels ? (duels / seen).toFixed(1) + ' per player' : 'None yet today', up: true },
      { k: 'Questions answered', v: fmtN(ans), d: ans ? pct(n(X.rights_today), ans) + '% right on average' : 'None yet today', up: true },
      { k: 'Day-1 retention', v: n(X.d1_base) ? r1 + '%' : '-', d: n(X.d1_base) ? 'Target 40%' : 'Not enough players yet', up: !n(X.d1_base) || r1 >= 40 },
      { k: 'Day-7 retention', v: n(X.d7_base) ? r7 + '%' : '-', d: n(X.d7_base) ? 'Target 20%' : 'Not enough players yet', up: !n(X.d7_base) || r7 >= 20 },
      { k: 'Ad views today', v: fmtN(n(X.ad_imps_today)), d: fmtN(n(X.ad_clicks_today)) + ' clicks', up: true }
    ].map(function (x) { return Object.assign(x, { dCls: 'kd' + (x.up ? ' up' : ' down') }); });
    V.bars = days.map(function (x, i) { var dt = new Date(x.day + 'T12:00:00'), v = n(x.players); return { h: Math.round(100 * v / mx), label: DAYS[dt.getDay()].charAt(0), val: fmtN(v), cls: 'bar' + (i === days.length - 1 ? ' today' : '') + (dt.getDay() === 6 ? ' sat' : ''), tip: DAYS[dt.getDay()] + ' ' + dt.getDate() + '.: ' + fmtN(v) + ' players' }; });
    var M = X.modes || {}, g = function (ks) { return ks.reduce(function (a, k) { return a + n(M[k]); }, 0); }, mt = Object.keys(M).reduce(function (a, k) { return a + n(M[k]); }, 0);
    V.modes = [{ k: 'Duel', v: g(['duel', 'challenge', 'daily', 'cup']), c: 'm-cl' }, { k: 'Floor duel', v: g(['floor']), c: 'm-xm' }, { k: 'vs Computer', v: g(['cpu', 'practice', 'tutorial']), c: 'm-cpu' }, { k: 'Private rooms', v: g(['room']), c: 'm-room' }].map(function (x) { var p = pct(x.v, mt); return Object.assign(x, { w: p, label: p + '%', cls: 'mbar ' + x.c }); });
    var cs = X.countries || [], ct = cs.reduce(function (a, c) { return a + n(c.n); }, 0), top = cs.slice(0, 5), rest = cs.slice(5).reduce(function (a, c) { return a + n(c.n); }, 0), nm = function (cc) { try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(cc) || cc; } catch (e) { return cc === 'XX' ? 'Unknown' : cc; } };
    V.countries = top.map(function (c) { return { k: c.cc === 'XX' ? 'Unknown' : nm(c.cc), v: pct(n(c.n), ct) + '%', w: pct(n(c.n), ct) }; }); if (rest) V.countries.push({ k: 'Other', v: pct(rest, ct) + '%', w: pct(rest, ct) });
    var openRep = (this.reports || []).filter(function (x) { return x.status === 'open'; }).reduce(function (a, x) { return a + x.n; }, 0);
    V.live = [{ k: 'Duels now', v: fmtN(n(X.live_now)) }, { k: 'Most played topic', v: X.top_topic || '-' }, { k: 'Hardest topic', v: X.hard_topic ? X.hard_topic.name + ' · ' + X.hard_topic.pct + '%' : '-' }, { k: 'Open question reports', v: String(openRep) }];
    V.repBadge = openRep; V.hasRepBadge = openRep > 0;
  }
  netRows(V, D, S) {
    var self = this, info = this.botInfo || {}, BP = D.botp || {}, SBP = S.saved.botp || {};
    V.botRows = Object.keys(BP).sort(function (a, b) { var x = info[a] || {}, y = info[b] || {}; return (x.kind === 'computer' ? 0 : 1) - (y.kind === 'computer' ? 0 : 1) || String(x.name).localeCompare(String(y.name)); }).map(function (id) {
      var b = BP[id], i = info[id] || {}, set = function (k, min, max, div) { return function (e) { var v = parseFloat(e.target.value); if (isNaN(v)) v = min; v = Math.max(min, Math.min(max, v)); self.setDraft('botp.' + id + '.' + k, Math.round(v / div * 1000) / 1000); }; };
      return { name: i.name, sub: i.kind === 'computer' ? 'vs Computer opponent' : 'Looks like a player · ' + i.cc + ' · Lv ' + i.level, skill: Math.round(b.skill * 100), speed: b.speed, activity: Math.round(b.activity * 100), fav: b.fav, isWorld: i.kind !== 'computer',
        cls: 'lrow' + (b.active ? '' : ' off') + (JSON.stringify(b) !== JSON.stringify(SBP[id]) ? ' changed' : ''), swCls: 'sw' + (b.active ? ' on' : ''), pressed: b.active ? 'true' : 'false', stateLabel: b.active ? 'Plays' : 'Benched',
        toggle: function () { self.setDraft('botp.' + id + '.active', !b.active); }, onSkill: set('skill', 0, 100, 100), onSpeed: set('speed', 0.5, 15, 1), onAct: set('activity', 0, 100, 100),
        onFav: function (e) { self.setDraft('botp.' + id + '.fav', String(e.target.value).toLowerCase().replace(/[^a-z0-9_, -]/g, '').slice(0, 120)); } }; });
    V.hasBots = V.botRows.length > 0;
    var BC = D.betaCodes || {}, SBC = S.saved.betaCodes || {};
    V.betaRows = Object.keys(BC).sort().map(function (c) { var x = BC[c], isNew = !SBC[c];
      return { code: c, sub: x.uses + ' of ' + x.max + ' used' + (x.note ? ' · ' + x.note : '') + (isNew ? ' · new: publish to switch it on' : ''), max: x.max, cls: 'lrow' + (isNew || SBC[c].max !== x.max ? ' changed' : ''),
        onMax: function (e) { self.setDraft('betaCodes.' + c + '.max', Math.max(1, Math.min(100000, parseInt(e.target.value, 10) || 1))); }, remove: function () { var o = clone(BC); delete o[c]; self.setDraft('betaCodes', o); } }; });
    V.hasBeta = V.betaRows.length > 0; V.noBeta = !V.hasBeta; V.bcode = S.bcode; V.bmax = S.bmax;
  }
  onBcode(e) { this.setState({ bcode: String(e.target.value).toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24) }); }
  onBmax(e) { this.setState({ bmax: Math.max(1, Math.min(100000, parseInt(e.target.value, 10) || 1)) }); }
  addBeta() {
    var c = this.state.bcode, BC = this.state.draft.betaCodes || {};
    if (!/^[A-Z0-9-]{4,24}$/.test(c)) { this.toast('Invite codes are 4 to 24 letters, numbers or dashes.'); return; }
    if (BC[c]) { this.toast('That code already exists.'); return; }
    var o = clone(BC); o[c] = { max: this.state.bmax, uses: 0, note: '' }; this.setDraft('betaCodes', o); this.setState({ bcode: '' });
  }


  /* config draft */
  diffs() {
    var out = [], walk = function (a, b, path) {
      Object.keys(Object.assign({}, a, b)).forEach(function (k) {
        var p = path ? path + '.' + k : k, x = a ? a[k] : undefined, y = b ? b[k] : undefined;
        if (x && typeof x === 'object' || y && typeof y === 'object') walk(x || {}, y || {}, p);
        else if (x !== y && !(x === undefined && (y === false || y === ''))) out.push({ path: p, from: x, to: y });
      });
    };
    walk(this.state.saved, this.state.draft, '');
    return out;
  }
  setDraft(path, val) { var d = clone(this.state.draft); setPath(d, path, val); this.setState({ draft: d }); }
  publish() {
    var ds = this.diffs(), self = this;
    if (!ds.length) return;
    if (LIVE) { this.netPublish(); return; }
    var cfg = {}, def = CFG_DEFAULTS, d = this.state.draft;
    // store only what differs from defaults
    var walk = function (a, b, path) { Object.keys(b).forEach(function (k) { var p = path ? path + '.' + k : k; if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) walk(a ? a[k] : undefined, b[k], p); else if (!a || a[k] !== b[k]) setPath(cfg, p, b[k]); }); };
    walk(def, d, '');
    this.store.cfg = cfg;
    var qlog = {};
    ds.forEach(function (x) { var m = /^questions\.(edit|add|off)\.([^.]+)(?:\.(\d+))?/.exec(x.path); if (m) { var k = m[1] === 'add' ? m[2] + '-n' + (m[3] || '') : m[2]; qlog[k] = m[1] === 'off' ? (x.to ? 'switched off' : 'switched on') : m[1] === 'add' ? 'added' : 'edited'; return; } if (!/^ads\.campaigns\./.test(x.path)) self.logEntry(x.path + ': ' + short(x.from) + ' → ' + short(x.to)); });
    Object.keys(qlog).forEach(function (k) { self.logEntry('Question ' + k + ' ' + qlog[k]); });
    var oc = self.state.saved.ads.campaigns || [], nc = d.ads.campaigns || [], byId = function (a, id) { return a.filter(function (c) { return c.id === id; })[0]; };
    nc.forEach(function (c) { var o = byId(oc, c.id); if (!o) { self.logEntry('Campaign “' + c.name + '” added' + (c.on ? ' and running' : ' (paused)')); return; } var ch = Object.keys(c).filter(function (k) { return c[k] !== o[k]; }); if (ch.length) self.logEntry('Campaign “' + c.name + '” changed: ' + ch.join(', ')); });
    oc.forEach(function (c) { if (!byId(nc, c.id)) self.logEntry('Campaign “' + c.name + '” removed'); });
    this.persist();
    this.setState({ saved: clone(d) });
    this.toast('Published ' + ds.length + (ds.length === 1 ? ' change' : ' changes') + ': players get them on their next game load.');
  }
  discard() { this.setState({ draft: clone(this.state.saved) }); this.toast('Changes discarded.'); }
  resetSection() {
    var sec = this.state.sec, key = { rules: 'rules', econ: 'econ', events: 'events', topics: 'topics', leagues: 'leagues', ads: 'ads', bots: 'bots', shop: 'shop', quests: 'quests', announce: 'announce' }[sec];
    if (!key) return;
    var d = clone(this.state.draft); d[key] = clone(CFG_DEFAULTS[key]); this.setState({ draft: d }); this.toast('Section reset to defaults: publish to apply.');
  }

  /* ad campaigns */
  camps() { return clone(this.state.draft.ads.campaigns || []); }
  setCamps(a) { this.setDraft('ads.campaigns', a); }
  newCamp() { var a = this.camps(), d = new Date(), iso = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    a.unshift({ id: 'c' + Date.now().toString(36), adv: '', name: 'New campaign', place: 'inter', img: '', url: 'https://', cta: 'Learn more', from: iso, to: '', cap: 0, perUser: 2, cc: '', weight: 1, on: false });
    this.setCamps(a); this.setState({ camp: 0 }); }
  closeCamp() { this.setState({ camp: null }); }
  delCamp() { var a = this.camps(), i = this.state.camp; if (i == null) return; var n = a[i].name; a.splice(i, 1); this.setCamps(a); this.setState({ camp: null }); this.toast('“' + n + '” removed: publish to apply.'); }
  editCamp(k, v) { var a = this.camps(), i = this.state.camp; if (i == null || !a[i]) return; a[i][k] = v; this.setCamps(a); }
  sampleImg() { var a = this.camps(), c = a[this.state.camp]; if (!c) return; var ban = c.place === 'banner'; this.editCamp('img', creative(c.adv || c.name || 'Your ad here', c.name, '#6C3BFF', '#34D1BF', ban ? 640 : 1280, ban ? 100 : 720)); }
  onImg(e) {
    var self = this, f = e.target.files && e.target.files[0]; if (!f) return;
    if (!/^image\//.test(f.type)) { this.toast('Pick an image (JPG, PNG or WebP).'); return; }
    var c = this.camps()[this.state.camp], ban = c && c.place === 'banner', fr = new FileReader();
    fr.onload = function () { var im = new Image(); im.onload = function () {
      var W = ban ? 640 : 1280, H = ban ? 100 : 720, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var g = cv.getContext('2d'), sc = Math.max(W / im.width, H / im.height), w = im.width * sc, h = im.height * sc; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
      self.editCamp('img', cv.toDataURL('image/jpeg', 0.82));
      self.toast('Image fitted to ' + W + '×' + H + (Math.abs(im.width / im.height - W / H) > 0.15 ? ': edges were cropped' : '') + '.');
    }; im.src = fr.result; }; fr.readAsDataURL(f);
  }
  adStats() { if (this.preview) return null; if (LIVE) return this.ads || {}; try { return JSON.parse(window.localStorage.getItem('bb-adstats') || '{}') || {}; } catch (e) { return {}; } }
  campStats(c) {
    var S = this.adStats(), today = isoDay(Date.now());
    if (!S) { var r = rngA(hashA(c.id)), imp = c.from <= today && (!c.to || c.to >= today) ? Math.floor(4000 + r() * 30000) : 0; return { today: Math.floor(imp / 9), imp: imp, clk: Math.floor(imp * (0.006 + r() * 0.012)) }; }
    var x = S[c.id] || {}, sum = function (o) { return Object.keys(o || {}).reduce(function (a, k) { return a + o[k]; }, 0); };
    return { today: (x.d && x.d[today]) || 0, imp: sum(x.d), clk: sum(x.clk) };
  }
  exportCsv() {
    var self = this, rows = [['Advertiser', 'Campaign', 'Placement', 'From', 'To', 'Impressions', 'Clicks', 'CTR']];
    (this.state.saved.ads.campaigns || []).forEach(function (c) { var st = self.campStats(c); rows.push([c.adv, c.name, c.place, c.from, c.to || 'open', st.imp, st.clk, st.imp ? (100 * st.clk / st.imp).toFixed(2) + '%' : '0%']); });
    var csv = rows.map(function (r) { return r.map(function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
    try { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'duelbolt-ad-report-' + isoDay(Date.now()) + '.csv'; document.body.appendChild(a); a.click(); a.remove(); this.toast('Report downloaded.'); } catch (e) { this.toast('Download not available here.'); }
  }

  /* players (simulated + this browser's real profile) */
  realProfile() { if (this.preview) return null; try { return JSON.parse(window.localStorage.getItem('bb-profile') || 'null'); } catch (e) { return null; } }
  playerList() {
    if (LIVE) return this.players || [];
    var self = this, base = [], seen = {}, now = Date.now();
    WORLD.forEach(function (w) { base.push({ name: USERNAMES[w.name] || w.user || w.name.toLowerCase(), cc: w.cc }); });
    SLO_NAMES.forEach(function (n) { base.push({ name: n, cc: 'SI' }); });
    var list = base.filter(function (x) { if (seen[x.name]) return false; seen[x.name] = 1; return true; }).map(function (x) {
      var r = rngA(hashA(x.name)), lvl = 1 + Math.floor(r() * 40), games = Math.floor(lvl * (8 + r() * 20));
      var st = self.store.players[x.name] || {};
      return { name: x.name, cc: x.cc, level: lvl, league: ['Bronze', 'Silver', 'Gold', 'Diamond', 'Genius'][Math.min(4, Math.floor(lvl / 9))], coins: Math.floor(r() * 3000) + (st.granted || 0), games: games,
        wins: Math.floor(games * (0.15 + r() * 0.2)), joined: now - Math.floor(r() * 120) * 864e5, last: now - Math.floor(r() * 72) * 3600000, banned: !!st.banned, muted: !!st.muted, reports: Math.floor(r() * 3), real: false };
    });
    var me = this.realProfile();
    if (me && me.created) list.unshift({ name: me.name, cc: me.cc, level: 1 + Math.floor((me.xp || 0) / 150), league: 'None', coins: me.coins, games: me.stats ? me.stats.games : 0, wins: me.stats ? me.stats.wins : 0, joined: now, last: now, banned: !!(this.store.players[me.name] || {}).banned, muted: false, reports: 0, real: true });
    return list;
  }
  onQ(e) { this.setState({ q: String(e.target.value).slice(0, 30) }); if (LIVE) this.netPlayersSoon(String(e.target.value).slice(0, 30)); }
  closeSel() { this.setState({ sel: null }); }
  onGrant(e) { this.setState({ grant: Math.max(0, Math.min(100000, parseInt(e.target.value, 10) || 0)) }); }
  pState(name) { if (!this.store.players[name]) this.store.players[name] = {}; return this.store.players[name]; }
  doGrant() {
    var n = this.state.sel, amt = this.state.grant;
    if (!n || !amt || !this.isAdmin()) return;
    if (LIVE) { this.netPlayer({ coins: amt }, 'Granted ' + amt + ' coins to ' + n, '+' + amt + ' coins sent to ' + n + '.'); return; }
    var me = this.realProfile();
    if (me && me.name === n) { me.coins += amt; try { window.localStorage.setItem('bb-profile', JSON.stringify(me)); } catch (e) { } }
    else { var st = this.pState(n); st.granted = (st.granted || 0) + amt; }
    this.logEntry('Granted ' + amt + ' coins to ' + n); this.setState({ v: this.state.v + 1 }); this.toast('+' + amt + ' coins sent to ' + n + '.');
  }
  toggleBan() { var n = this.state.sel; if (!n) return; if (LIVE) { var pb = this.netSel(); if (pb) this.netPlayer({ banned: !pb.banned }, (pb.banned ? 'Unbanned ' : 'Banned ') + n, n + (pb.banned ? ' is unbanned.' : ' is banned.')); return; } var st = this.pState(n); st.banned = !st.banned; this.logEntry((st.banned ? 'Banned ' : 'Unbanned ') + n); this.setState({ v: this.state.v + 1 }); this.toast(n + (st.banned ? ' is banned.' : ' is unbanned.')); }
  toggleMute() { var n = this.state.sel; if (!n) return; if (LIVE) { var pm = this.netSel(); if (pm) this.netPlayer({ muted: !pm.muted }, (pm.muted ? 'Unmuted ' : 'Muted reactions for ') + n, ''); return; } var st = this.pState(n); st.muted = !st.muted; this.logEntry((st.muted ? 'Muted reactions for ' : 'Unmuted ') + n); this.setState({ v: this.state.v + 1 }); }
  resetName() { var n = this.state.sel; if (!n) return; if (LIVE) { this.netPlayer({ resetName: true }, 'Forced username reset for ' + n, n + ' must pick a new username on next launch.', true); return; } this.logEntry('Forced username reset for ' + n); this.toast(n + ' must pick a new username on next launch.'); }
  reportList() {
    if (LIVE) return this.reports || [];
    var self = this, now = Date.now(), out = [], real = [];
    if (!this.preview) { try { real = JSON.parse(window.localStorage.getItem('bb-reports') || '[]'); } catch (e) { } }
    real.forEach(function (r, i) { var id = 'real' + r.t; out.push({ id: id, qid: r.id, q: r.q, reason: REASONS[r.reason] || r.reason, by: r.by, t: r.t, real: true, status: self.store.reports[id] || 'open', n: 1 }); });
    var all = []; TOPICS.forEach(function (t) { t.q.forEach(function (q, i) { all.push({ id: t.id + '-' + i, q: q[0] }); }); });
    var keys = Object.keys(REASONS);
    for (var i = 0; i < 8; i++) { var r = rngA(i * 97 + 13), pick = all[Math.floor(r() * all.length)], id = 'r' + i; out.push({ id: id, qid: pick.id, q: pick.q, reason: REASONS[keys[Math.floor(r() * keys.length)]], by: WORLD[Math.floor(r() * WORLD.length)].user, t: now - Math.floor(r() * 2880) * 60000, real: false, status: this.store.reports[id] || 'open', n: 1 + Math.floor(r() * 6) }); }
    return out;
  }
  actReport(rep, what) {
    if (LIVE) { this.netReport(rep, what); return; }
    this.store.reports[rep.id] = what;
    if (what === 'disabled') { var off = clone(this.state.draft.questions.off); off[rep.qid] = true; this.setDraft('questions.off', off); }
    if (rep.real && !this.preview) { try { var list = JSON.parse(window.localStorage.getItem('bb-reports') || '[]'); list.forEach(function (x) { if ('real' + x.t === rep.id) x.status = what; }); window.localStorage.setItem('bb-reports', JSON.stringify(list)); } catch (e) { } }
    this.logEntry('Report on ' + rep.qid + ' (' + rep.reason + '): ' + what); this.setState({ v: this.state.v + 1 });
    if (what === 'disabled') this.toast('Question switched off in the draft: publish to apply.');
  }
  allT() { var D = this.state.draft, list = TOPICS.slice(); ((D.topics && D.topics.custom) || []).forEach(function (c) { if (!list.some(function (t) { return t.id === c.id; })) list.push({ id: c.id, name: c.name, cat: c.cat, q: [], custom: true }); }); return list; }
  /* your own topics */
  newTopic() { this.setState({ tf: { id: '', name: '', cat: '', color: 'coral', cover: '', desc: '' } }); }
  editTopic(c) { this.setState({ tf: Object.assign({}, c) }); }
  closeTopic() { this.setState({ tf: null }); }
  tfSet(k, v) { var f = Object.assign({}, this.state.tf); f[k] = v; this.setState({ tf: f }); }
  tfErr() { var f = this.state.tf || {}, n = String(f.name || '').trim(), c = String(f.cat || '').trim(); if (n.length < 2) return 'Give the topic a name.'; if (n.length > LIM.topic) return 'Topic name: ' + LIM.topic + ' characters max, so it fits on the card.'; if (!c) return 'Pick or type a category.'; if (c.length > LIM.cat) return 'Category: ' + LIM.cat + ' characters max.'; if (!f.cover) return 'Add a cover image.'; var self = this; if (this.allT().some(function (t) { return t.name.toLowerCase() === n.toLowerCase() && t.id !== f.id; })) return 'A topic with that name already exists.'; return ''; }
  saveTopic() {
    var f = this.state.tf; if (!f || this.tfErr()) return; var list = clone(this.state.draft.topics.custom || []), self = this;
    var rec = { id: f.id, name: f.name.trim(), cat: f.cat.trim(), color: f.color || 'coral', cover: f.cover, desc: String(f.desc || '').trim() };
    if (!rec.id) { var base = 'c-' + slug(rec.name), id = base, k = 2; while (this.allT().some(function (t) { return t.id === id; })) id = base + '-' + k++; rec.id = id; list.push(rec); }
    else list = list.map(function (x) { return x.id === rec.id ? rec : x; });
    this.setDraft('topics.custom', list); this.setState({ tf: null, qt: rec.id }); this.toast('“' + rec.name + '” saved to the draft. It goes live once it has ' + this.state.draft.rules.rounds + ' questions (one full duel).');
  }
  delTopic(c) { var dd = clone(this.state.draft); dd.topics.custom = (dd.topics.custom || []).filter(function (x) { return x.id !== c.id; }); delete dd.questions.add[c.id]; this.setState({ draft: dd }); /* one update: two setDraft calls in a row overwrite each other */ if (this.state.qt === c.id) this.setState({ qt: 'movies' }); this.toast('“' + c.name + '” removed from the draft.'); }
  onCover(e) { var self = this, f = e.target.files && e.target.files[0]; readImage(f, 512, 512, true, function (url, err) { if (err) { self.toast(err); return; } self.tfSet('cover', url); }); }
  /* questions */
  qList(tid) {
    var D = this.state.draft, t = this.allT().filter(function (x) { return x.id === tid; })[0], out = []; if (!t) return out;
    t.q.forEach(function (q, i) { var id = q.id || tid + '-' + i, e = D.questions.edit[id], m0 = q[6] && typeof q[6] === 'object' ? q[6] : null, m = (e && e[6]) || m0 || {}; out.push({ id: id, base: true, i: i, q: e ? e[0] : q[0], a: e ? e[1] : q[1], w: e ? [e[2], e[3], e[4]] : [q[2], q[3], q[4]], d: e ? e[5] : q[5], off: !!D.questions.off[id], edited: !!e, audio: !!t.audio, type: m.img ? m.type || 'photo_text' : 'text', img: m.img || '', alt: m.alt || '' }); });
    (D.questions.add[tid] || []).forEach(function (q, i) { out.push({ id: tid + '-n' + i, base: false, i: i, q: q.q, a: q.a, w: [q.w1, q.w2, q.w3], d: q.d || 2, off: !!q.off, edited: false, isNew: true, type: q.img ? q.type || 'photo_text' : 'text', img: q.img || '', alt: q.alt || '' }); });
    return out;
  }
  qMeta(id) { var M = this.store.qmeta = this.store.qmeta || {}; return M[id] || null; }
  qHist(id, what, checked) { var M = this.store.qmeta = this.store.qmeta || {}, m = M[id] = M[id] || { hist: [] }, now = Date.now(), who = this.state.sess ? this.state.sess.name : '?'; m.hist.unshift({ t: now, who: who, what: what }); m.hist = m.hist.slice(0, 30); if (checked) { m.checked = now; m.by = who; } this.persist(); }
  markChecked() { var id = this.state.qsel; if (!id) return; if (LIVE && !/-n\d+$/.test(id)) { this.netChecked(id); return; } this.qHist(id, 'Marked as checked', true); this.setState({ v: (this.state.v || 0) + 1 }); this.toast('Marked as checked today.'); }
  qIndex() { var D = this.state.draft, self = this; if (this._qi && this._qiD === D) return this._qi; var idx = [];
    this.allT().forEach(function (t) { self.qList(t.id).forEach(function (x) { if (!x.q && !x.a) return; idx.push({ id: x.id, tid: t.id, tname: t.name, q: x.q || '(photo)', tk: toks(x.q), an: normA(x.a) }); }); });
    this._qi = idx; this._qiD = D; return idx; }
  dupsOf(q, a, exceptId, min) { var tk = toks(q), an = normA(a), out = []; if (!tk.length && !an) return out; this.qIndex().forEach(function (e) { if (e.id === exceptId) return; var sc = simQ(tk, an, e.tk, e.an); if (sc >= (min || 0.6)) out.push({ id: e.id, q: e.q, topic: e.tname, tid: e.tid, sc: sc }); }); out.sort(function (x, y) { return y.sc - x.sc; }); return out.slice(0, 3); }
  openImport() { this.setState({ imp: { text: '', similar: false }, qsel: null }); }
  closeImport() { this.setState({ imp: null }); }
  impSet(k, v) { var o = Object.assign({}, this.state.imp); o[k] = v; this.setState({ imp: o }); }
  impExample() { this.impSet('text', IMPORT_EXAMPLE); }
  impParse() { var I = this.state.imp; if (!I) return []; var raw = String(I.text || '').replace(/\r/g, '').split('\n').filter(function (l) { return l.trim(); }); if (!raw.length) return [];
    var sep = raw[0].indexOf('\t') >= 0 ? '\t' : (raw[0].split(';').length > raw[0].split(',').length ? ';' : ','), self = this, seen = [], out = [];
    raw.forEach(function (line, n) { var c = splitRow(line, sep).map(function (x) { return String(x || '').trim(); });
      if (n === 0 && /^(question|vprasanje|q)$/i.test(c[0]) || n === 0 && /right|correct|answer|pravil/i.test(c[1] || '')) return;
      var lv = String(c[5] || '').toLowerCase(), d = lv === '1' || lv === 'easy' ? 1 : lv === '3' || lv === 'hard' ? 3 : 2, img = /^https:\/\//.test(c[6] || '') ? c[6] : '';
      var f = { q: c[0] || '', a: c[1] || '', w1: c[2] || '', w2: c[3] || '', w3: c[4] || '', d: d, type: img ? (c[0] ? 'photo_text' : 'photo') : 'text', img: img };
      var err = c.length < 5 ? 'Needs 5 columns: question, right, 3 wrong' : qValid(f, LIM), dup = err ? [] : self.dupsOf(f.q, f.a, null, 0.6), tk = toks(f.q), an = normA(f.a);
      var inBatch = !err && seen.some(function (o) { return simQ(tk, an, o.tk, o.an) >= 0.85; }); seen.push({ tk: tk, an: an });
      out.push({ n: n + 1, f: f, err: err, dup: dup, inBatch: inBatch, strong: dup.length && dup[0].sc >= 0.85 }); });
    return out; }
  impApply() { var rows = this.impParse(), I = this.state.imp, tid = this.state.qt, self = this, ok = rows.filter(function (r) { return !r.err && !r.inBatch && (I.similar || !r.strong); }); if (!ok.length) { this.toast('Nothing to import yet.'); return; }
    var add = clone(this.state.draft.questions.add), list = add[tid] || [], base = list.length;
    ok.forEach(function (r) { var f = r.f, rec = { q: f.type === 'photo' ? '' : f.q, a: f.a, w1: f.w1, w2: f.w2, w3: f.w3, d: f.d, off: false }; if (f.type !== 'text') { rec.type = f.type; rec.img = f.img; } list.push(rec); });
    add[tid] = list; this.setDraft('questions.add', add); ok.forEach(function (r, i) { self.qHist(tid + '-n' + (base + i), 'Imported', true); });
    var nBad = rows.filter(function (r) { return r.err; }).length; this.setState({ imp: null }); this.toast(LIVE ? ok.length + ' added to the draft · ' + (rows.length - ok.length - nBad) + ' skipped as duplicates · ' + nBad + ' rejected. Publish to put them live.' : ok.length + ' questions added to the draft. Publish to put them live.'); }
  pickTopic(tid) { this.setState({ qt: tid, qsel: null }); }
  openQ(id) { this.setState({ imp: null }); this.openQ2(id); }
  openQ2(id) { var Q = this.qList(this.state.qt).filter(function (x) { return x.id === id; })[0]; if (!Q) return; this.setState({ qsel: id, qf: { q: Q.q, a: Q.a, w1: Q.w[0], w2: Q.w[1], w3: Q.w[2], d: Q.d, type: Q.type || 'text', img: Q.img || '', alt: Q.alt || '', imgUrl: '' } }); if (LIVE) this.netHist(id); }
  newQ() { var tid = this.state.qt, add = clone(this.state.draft.questions.add); add[tid] = (add[tid] || []).concat([{ q: '', a: '', w1: '', w2: '', w3: '', d: 2, off: true }]); this.setDraft('questions.add', add); var id = tid + '-n' + (add[tid].length - 1); this.setState({ qsel: id, qf: { q: '', a: '', w1: '', w2: '', w3: '', d: 2, type: 'text', img: '', alt: '', imgUrl: '' } }); }
  closeQ() { this.setState({ qsel: null }); }
  qfSet(k, v) { var f = Object.assign({}, this.state.qf); f[k] = v; this.setState({ qf: f }); }
  onQImg(e) { var self = this, f = e.target.files && e.target.files[0]; readImage(f, 1200, 900, false, function (url, err, w, h) { if (err) { self.toast(err); return; } self.qfSet('img', url); if (w && Math.abs(w / h - 4 / 3) > 0.2) self.toast('Tip: 4:3 photos fill the frame best. This one gets bars at the sides or top.'); }); }
  useQImgUrl() { var u = String((this.state.qf || {}).imgUrl || '').trim(); if (!/^https:\/\//.test(u)) { this.toast('Paste a link that starts with https://'); return; } this.qfSet('img', u); }
  qfErr() { return qValid(this.state.qf || {}, LIM); }
  saveQ() {
    var id = this.state.qsel, f = this.state.qf, tid = this.state.qt; if (!id || this.qfErr()) return;
    var old = clone(this.qList(tid).filter(function (x) { return x.id === id; })[0] || {});
    var m = /-n(\d+)$/.exec(id);
    var ty = f.type || 'text', med = ty === 'text' ? null : { type: ty, img: f.img, alt: String(f.alt || '').trim() }, qq = ty === 'photo' ? '' : String(f.q || '').trim();
    if (m) { var add = clone(this.state.draft.questions.add); add[tid][+m[1]] = Object.assign({ q: qq, a: f.a.trim(), w1: f.w1.trim(), w2: f.w2.trim(), w3: f.w3.trim(), d: f.d, off: false }, med || {}); this.setDraft('questions.add', add); }
    else { var ed = clone(this.state.draft.questions.edit); ed[id] = [qq, f.a.trim(), f.w1.trim(), f.w2.trim(), f.w3.trim(), f.d]; if (med) ed[id].push(med); this.setDraft('questions.edit', ed); }
    var ch = []; if ((old.q || '') !== qq) ch.push('question'); if ((old.a || '') !== f.a.trim()) ch.push('right answer'); if ((old.w || []).join('|') !== [f.w1.trim(), f.w2.trim(), f.w3.trim()].join('|')) ch.push('wrong answers'); if (old.d !== f.d) ch.push('level'); if ((old.img || '') !== (med ? med.img : '')) ch.push('photo');
    this.qHist(id, old.q || old.a ? (ch.length ? 'Edited: ' + ch.join(', ') : 'Saved, no changes') : 'Created', true);
    this.toast('Saved to the draft: publish to put it live.');
  }
  revertQ() { var id = this.state.qsel; var ed = clone(this.state.draft.questions.edit); delete ed[id]; this.setDraft('questions.edit', ed); var self = this; setTimeout(function () { self.openQ(id); }, 0); }
  toggleQ(id) { var wasOff = (this.qList(this.state.qt).filter(function (x) { return x.id === id; })[0] || {}).off; this.qHist(id, wasOff ? 'Switched on' : 'Switched off'); var m = /^(.*)-n(\d+)$/.exec(id); if (m) { var add = clone(this.state.draft.questions.add); add[m[1]][+m[2]].off = !add[m[1]][+m[2]].off; this.setDraft('questions.add', add); return; } var off = clone(this.state.draft.questions.off); if (off[id]) delete off[id]; else off[id] = true; this.setDraft('questions.off', off); }

  /* view */
  renderVals() {
    var S = this.state, self = this, V = {}, admin = this.isAdmin(), D = S.draft;
    ['login', 'logout', 'onEmail', 'onPass', 'loginKey', 'togglePass', 'fieldVal', 'publish', 'discard', 'resetSection', 'onQ', 'closeSel', 'onGrant', 'doGrant', 'toggleBan', 'toggleMute', 'resetName', 'newCamp', 'closeCamp', 'delCamp', 'onImg', 'sampleImg', 'exportCsv', 'newQ', 'closeQ', 'saveQ', 'revertQ', 'newTopic', 'closeTopic', 'saveTopic', 'onCover', 'onQImg', 'useQImgUrl', 'markChecked', 'openImport', 'closeImport', 'impExample', 'impApply', 'addBeta', 'onBcode', 'onBmax'].forEach(function (k) { V[k] = self[k]; });
    V.isLogin = !S.sess && !S.boot && !S.noAccess; V.isApp = !!S.sess; V.isNoAccess = !S.sess && !!S.noAccess; V.noAccessOut = function () { self.logout(); }; V.loginCta = S.busy ? 'Signing in…' : 'Sign in'; V.sim = !LIVE; V.busy = !!S.busy;
    V.email = S.email; V.pass = S.pass; V.loginErr = S.loginErr; V.hasLoginErr = !!S.loginErr; V.passType = S.showPass ? 'text' : 'password'; V.passShown = S.showPass ? 'true' : 'false'; V.passLabel = S.showPass ? 'Hide' : 'Show';
    V.hasToast = !!S.toast; V.toast = S.toast;
    if (!S.sess) return V;
    var sec = S.sec;
    if (!admin && NAV.some(function (n) { return n[0] === sec && n[2] === 'admin'; })) sec = 'dash';
    V.who = S.sess.name; V.roleLabel = admin ? 'Admin' : 'Moderator'; V.roleCls = 'role ' + (admin ? 'r-admin' : 'r-mod');
    V.nav = NAV.map(function (n) { var locked = n[2] === 'admin' && !admin; return { label: n[1], d: IC[n[0]], cls: 'nv' + (sec === n[0] ? ' on' : '') + (locked ? ' locked' : ''), current: sec === n[0] ? 'page' : 'false', locked: locked, go: function () { if (locked) { self.toast('Admins only.'); return; } self.setState({ sec: n[0], sel: null }); } }; });
    V.title = SEC_TITLES[sec][0]; V.sub = SEC_TITLES[sec][1];
    var ds = this.diffs();
    V.dirty = ds.length > 0; V.dirtyLabel = ds.length + (ds.length === 1 ? ' unpublished change' : ' unpublished changes');
    V.canEditCfg = admin || sec === 'announce' || sec === 'questions' || sec === 'reports';
    V.isForm = !!FORMS[sec]; V.canReset = !!{ rules: 1, econ: 1, events: 1, topics: 1, leagues: 1, ads: 1, bots: 1, shop: 1, quests: 1, announce: 1 }[sec];
    ['dash', 'players', 'reports', 'shop', 'quests', 'audit', 'announce', 'bots', 'beta', 'ads', 'questions', 'topics'].forEach(function (k) { V['is_' + k] = sec === k; });

    // generic form
    V.fields = (FORMS[sec] || []).map(function (f) {
      var path = f[0], type = f[2], o = f[3], val = getPath(D, path), sv = getPath(S.saved, path), changed = val !== sv;
      var fv = { label: f[1], help: o.help || '', hasHelp: !!o.help, unit: o.unit || '', isNum: type === 'num', isBool: type === 'bool', isSel: type === 'sel', isText: type === 'text', isLine: type === 'line', ph: o.ph || '', cls: 'fld' + (changed ? ' changed' : ''), val: val, defLabel: 'Default ' + getPath(CFG_DEFAULTS, path) + (o.unit && o.unit.length < 4 ? ' ' + o.unit : '') };
      if (type === 'num') { fv.min = o.min; fv.max = o.max; fv.step = o.step || 1; fv.on = function (e) { var n = parseFloat(e.target.value); if (isNaN(n)) n = o.min || 0; n = Math.max(o.min, Math.min(o.max, n)); self.setDraft(path, n); }; fv.dec = function () { self.setDraft(path, Math.max(o.min, (val || 0) - (o.step || 1))); }; fv.inc = function () { self.setDraft(path, Math.min(o.max, (val || 0) + (o.step || 1))); }; }
      if (type === 'bool') { fv.swCls = 'sw' + (val ? ' on' : ''); fv.pressed = val ? 'true' : 'false'; fv.toggle = function () { self.setDraft(path, !val); }; fv.stateLabel = val ? 'On' : 'Off'; }
      if (type === 'sel') fv.opts = o.opts.map(function (op) { return { label: op[1], cls: 'sg' + (String(val) === String(op[0]) ? ' on' : ''), on: String(val) === String(op[0]), pick: function () { self.setDraft(path, op[0]); } }; });
      if (type === 'line') { fv.on = function (e) { self.setDraft(path, String(e.target.value).trim().slice(0, o.max)); }; }
      if (type === 'text') { fv.on = function (e) { self.setDraft(path, String(e.target.value).slice(0, o.max)); }; fv.count = String(val || '').length + ' / ' + o.max; }
      return fv;
    });

    // ads
    var today = isoDay(Date.now()), camps = D.ads.campaigns || [];
    var statusOf = function (c) { return !c.on ? ['Paused', 'p-mute'] : !c.img ? ['No image', 'p-open'] : c.from && today < c.from ? ['Scheduled', 'p-open'] : c.to && today > c.to ? ['Ended', 'p-mute'] : ['Live', 'p-ok']; };
    V.campRows = camps.map(function (c, i) { var st = statusOf(c), ss = self.campStats(c); return { name: c.name || 'Untitled', adv: c.adv || 'No advertiser', place: { inter: 'Interstitial', banner: 'Banner', both: 'Interstitial + banner' }[c.place], dates: (c.from || '…') + ' → ' + (c.to || 'open'), img: c.img, hasImg: !!c.img, noImg: !c.img,
      status: st[0], stCls: 'pill ' + st[1], stat: fmtN(ss.imp) + ' views · ' + fmtN(ss.clk) + ' clicks · CTR ' + (ss.imp ? (100 * ss.clk / ss.imp).toFixed(1) : '0') + '%', cls: 'camp' + (S.camp === i ? ' on' : ''), open: function () { self.setState({ camp: i }); } }; });
    V.hasCamps = camps.length > 0; V.noCamps = !camps.length;
    V.statNote = this.preview ? 'Simulated numbers' : 'Counted on the server';
    var desc = function (place) { var f = pickAd(D, place, { today: today, stats: self.adStats() || {}, cc: 'SI', rand: 0 }); return !f ? 'Nothing: slot stays empty' : f.src === 'direct' ? 'Campaign “' + f.c.name + '”' : f.src === 'google' ? 'Google' + (f.test ? ' (test mode)' : '') : 'House promo'; };
    V.fall = [{ n: '1', t: 'Your campaigns', s: 'Sold directly. Dates, caps, country and weight decide which one shows.' }, { n: '2', t: 'Google', s: D.ads.net.on ? (D.ads.net.pubId ? 'Fills every gap.' + (D.ads.net.test ? ' Test mode is on.' : '') : 'On, but no publisher ID yet.') : 'Off.' }, { n: '3', t: 'House promo', s: D.ads.house ? 'Shop promo: never an empty slot.' : 'Off.' }];
    V.nowInter = desc('inter'); V.nowBanner = D.ads.banner ? desc('banner') : 'Banner is off'; V.nowReward = desc('reward');
    var ci = S.camp, cc = ci != null ? camps[ci] : null; V.hasCamp = !!cc && sec === 'ads';
    if (cc) {
      var urlOk = /^https:\/\/[^\s.]+\.[^\s]+$/.test(cc.url || ''), datesOk = !cc.to || !cc.from || cc.from <= cc.to, set = function (k, num, max) { return function (e) { var v = e.target.value; self.editCamp(k, num ? Math.max(0, Math.min(max, parseInt(v, 10) || 0)) : String(v).slice(0, max)); }; };
      V.cp = { adv: cc.adv, name: cc.name, url: cc.url, cta: cc.cta, from: cc.from, to: cc.to, cap: cc.cap, perUser: cc.perUser, cc: cc.cc, weight: cc.weight, img: cc.img, hasImg: !!cc.img, noImg: !cc.img, isBanner: cc.place === 'banner', notBanner: cc.place !== 'banner',
        spec: cc.place === 'banner' ? 'Banner 640×100 (shown at 320×50)' : 'Interstitial 1280×720 (16:9)' + (cc.place === 'both' ? ': the banner uses the centre strip' : ''),
        onAdv: set('adv', 0, 40), onName: set('name', 0, 50), onUrl: set('url', 0, 300), onCta: set('cta', 0, 18), onFrom: set('from', 0, 10), onTo: set('to', 0, 10), onCap: set('cap', 1, 10000000), onPer: set('perUser', 1, 50), onCc: set('cc', 0, 40), onWeight: set('weight', 1, 10),
        places: PLACES.map(function (p) { return { label: p[1], cls: 'sg' + (cc.place === p[0] ? ' on' : ''), on: cc.place === p[0], pick: function () { self.editCamp('place', p[0]); } }; }),
        swCls: 'sw' + (cc.on ? ' on' : ''), pressed: cc.on ? 'true' : 'false', stateLabel: cc.on ? 'Running' : 'Paused', toggle: function () { self.editCamp('on', !cc.on); },
        urlErr: !urlOk, dateErr: !datesOk, status: statusOf(cc)[0], stCls: 'pill ' + statusOf(cc)[1] };
    } else V.cp = {};

    // announce preview
    V.anPreview = D.announce.text || 'Your message appears here.'; V.anCls = 'announce an-' + D.announce.kind + (D.announce.on ? '' : ' off'); V.anState = D.announce.on ? 'Visible on the Play screen' : 'Hidden';

    // shop list
    var kindName = { back: 'Card back', table: 'Table', emote: 'Reaction', fx: 'Win effect' };
    V.shopRows = [['back', BACKS], ['table', TABLES], ['fx', FXS], ['emote', EMOTES]].reduce(function (acc, pair) {
      pair[1].forEach(function (it) {
        var priced = it.price != null && it.price > 0, pp = D.shop.prices[it.id], price = pp != null ? pp : it.price, off = !!D.shop.off[it.id];
        acc.push({ name: it.name || it.t, kind: kindName[pair[0]], priced: priced, unpriced: !priced, how: it.special || (it.price === 0 ? 'Free / default' : ''), price: price, anim: !!it.anim,
          cls: 'lrow' + (off ? ' off' : '') + ((pp != null && pp !== it.price) || off !== !!S.saved.shop.off[it.id] ? ' changed' : ''),
          swCls: 'sw' + (off ? '' : ' on'), pressed: off ? 'false' : 'true', stateLabel: off ? 'Hidden' : 'On sale',
          onPrice: function (e) { var n = Math.max(0, Math.min(100000, parseInt(e.target.value, 10) || 0)); self.setDraft('shop.prices.' + it.id, n); },
          toggle: function () { self.setDraft('shop.off.' + it.id, !off); } });
      });
      return acc;
    }, []);

    // quests list
    V.questRows = QUEST_POOL.map(function (q) {
      var rr = D.quests.rewards[q.id], reward = rr != null ? rr : q.r, off = !!D.quests.off[q.id];
      return { name: q.t, goal: (q.beg ? 'Beginners (under level 5) · ' : '') + 'Goal ' + q.goal, reward: reward, cls: 'lrow' + (off ? ' off' : ''), swCls: 'sw' + (off ? '' : ' on'), pressed: off ? 'false' : 'true', stateLabel: off ? 'Off' : 'In rotation',
        onReward: function (e) { self.setDraft('quests.rewards.' + q.id, Math.max(0, Math.min(5000, parseInt(e.target.value, 10) || 0))); }, toggle: function () { self.setDraft('quests.off.' + q.id, !off); } };
    });
    V.questOn = QUEST_POOL.filter(function (q) { return !D.quests.off[q.id]; }).length; V.questWarn = V.questOn < 3; V.questOnLabel = V.questOn + ' of ' + QUEST_POOL.length + ' quests in rotation: players get 3 a day.';

    // personas
    V.personaRows = PERSONAS.map(function (x) { var off = !!D.bots.off[x.id]; return { name: x.name, title: x.title, traits: Math.round(x.q.skill * 100) + '% right on Normal · answers in about ' + x.q.speed + ' s', cls: 'lrow' + (off ? ' off' : ''), swCls: 'sw' + (off ? '' : ' on'), pressed: off ? 'false' : 'true', stateLabel: off ? 'Benched' : 'Plays', toggle: function () { self.setDraft('bots.off.' + x.id, !off); } }; });

    // topics
    var bankN = function (t) { return t.q.filter(function (q, i) { return !D.questions.off[q.id || t.id + '-' + i]; }).length + (D.questions.add[t.id] || []).filter(function (q) { return !q.off; }).length; };
    var CUS = (D.topics && D.topics.custom) || [], cats = {}; this.allT().forEach(function (t) { if (t.cat) cats[t.cat] = 1; });
    V.catOpts = Object.keys(cats).sort().map(function (c) { return { v: c }; });
    V.myTopics = CUS.map(function (c) { var n = LIVE ? bankN(self.allT().filter(function (t) { return t.id === c.id; })[0] || { id: c.id, q: [] }) : (D.questions.add[c.id] || []).filter(function (q) { return !q.off; }).length; return { name: c.name, sub: c.cat + ' · ' + n + ' live question' + (n === 1 ? '' : 's') + (n < D.rules.rounds ? ' · needs ' + (D.rules.rounds - n) + ' more to go live' : ' · live'), warn: n < D.rules.rounds, bg: c.cover ? "url('" + c.cover + "')" : 'none', tileCls: 'mt-tile tcol-' + (c.color || 'coral'), edit: function () { self.editTopic(c); }, del: function () { self.delTopic(c); }, questions: function () { self.setState({ sec: 'questions', qt: c.id, qsel: null }); } }; });
    V.hasMyTopics = V.myTopics.length > 0; V.noMyTopics = !V.hasMyTopics;
    var TF = S.tf; V.hasTf = !!TF && sec === 'topics'; var tferr = TF ? this.tfErr() : '';
    V.tf = TF ? { title: TF.id ? 'Edit topic' : 'New topic', name: TF.name, cat: TF.cat, desc: TF.desc, cover: TF.cover, hasCover: !!TF.cover, noCover: !TF.cover, coverBg: TF.cover ? "url('" + TF.cover + "')" : 'none', prevCls: 'mt-tile big tcol-' + (TF.color || 'coral'),
      cn: counter(String(TF.name || '').trim().length, 14, LIM.topic), err: tferr, hasErr: !!tferr, cantSave: !!tferr,
      colors: TCOLORS.map(function (c) { return { cls: 'cdot tcol-' + c[0] + (TF.color === c[0] ? ' on' : ''), on: TF.color === c[0], label: c[0], pick: function () { self.tfSet('color', c[0]); } }; }),
      onName: function (e) { self.tfSet('name', String(e.target.value).slice(0, 40)); }, onCat: function (e) { self.tfSet('cat', String(e.target.value).slice(0, 30)); }, onDesc: function (e) { self.tfSet('desc', String(e.target.value).slice(0, 80)); }, clearCover: function () { self.tfSet('cover', ''); } } : {};
    V.topicRows = this.allT().filter(function (t) { return !t.custom; }).map(function (t) { var off = !!D.topics.off[t.id], sp = (D.topics.sponsor[t.id] || {}).name || '', n = bankN(t);
      return { name: t.name, sub: t.cat + ' · ' + n + ' live questions' + (t.audio ? ' · audio' : ''), sponsor: sp, warn: n < 7, cls: 'lrow trow-a' + (off ? ' off' : ''), swCls: 'sw' + (off ? '' : ' on'), pressed: off ? 'false' : 'true', stateLabel: off ? 'Hidden' : 'Live',
        toggle: function () { self.setDraft('topics.off.' + t.id, !off); }, onSponsor: function (e) { var v = String(e.target.value).trim().slice(0, 40); var spn = clone(D.topics.sponsor); if (v) spn[t.id] = { name: v }; else delete spn[t.id]; self.setDraft('topics.sponsor', spn); } }; });
    V.todOpts = [{ id: '', name: 'Automatic (rotates daily)' }].concat(this.allT().filter(function (t) { return !D.topics.off[t.id]; }).map(function (t) { return { id: t.id, name: t.name }; })).map(function (o) { return { label: o.name, cls: 'sg' + (D.topics.ofDay === o.id ? ' on' : ''), on: D.topics.ofDay === o.id, pick: function () { self.setDraft('topics.ofDay', o.id); } }; });

    // questions
    var qt = S.qt, qrows = this.qList(qt), reps = {};
    this.reportList().forEach(function (r) { if (r.status === 'open') reps[r.qid] = (reps[r.qid] || 0) + r.n; });
    V.qTopics = this.allT().map(function (t) { return { label: t.name + (t.custom ? ' ·' : ''), cls: 'qt' + (t.id === qt ? ' on' : ''), on: t.id === qt, pick: function () { self.pickTopic(t.id); } }; });
    V.qFilters = [['all', 'All'], ['easy', 'Too easy'], ['hard', 'Check: very low'], ['reported', 'Reported'], ['dup', 'Similar'], ['stale', 'Not checked'], ['off', 'Switched off']].map(function (f) { return { label: f[1], cls: 'sg' + (S.qfilter === f[0] ? ' on' : ''), on: S.qfilter === f[0], pick: function () { self.setState({ qfilter: f[0] }); } }; });
    var curT = this.allT().filter(function (t) { return t.id === qt; })[0] || TOPICS[0];
    V.qTopicName = curT.name; V.qAudio = !!curT.audio;
    var SIX = 182 * 864e5, nowT = Date.now();
    V.qRows = qrows.map(function (x) { var mt = self.qMeta(x.id), chk = mt && mt.checked, stale = !chk || nowT - chk > SIX, dps = (S.qfilter === 'dup') ? self.dupsOf(x.q, x.a, x.id, 0.6) : [], acc = x.isNew ? null : accOf(x.id, x.d), rp = reps[x.id] || 0, flag = acc == null ? '' : acc > 92 ? 'easy' : acc < 15 ? 'hard' : '';
      return { id: x.id, q: x.q || (x.img ? '(photo only)' : '(empty)'), typeLabel: x.type === 'photo' ? 'Photo' : x.type === 'photo_text' ? 'Photo + text' : '', hasType: x.type && x.type !== 'text', a: x.a, d: ['', 'Easy', 'Medium', 'Hard'][x.d] || '', acc: acc == null ? 'new' : acc + '%', accW: acc == null ? 0 : acc, accCls: 'acc' + (flag ? ' ' + flag : ''), flag: flag, rep: rp, hasRep: rp > 0, edited: x.edited, isNew: !!x.isNew, off: x.off,
        played: x.isNew ? '-' : LIVE ? fmtN((QSTAT[x.id] || {}).plays || 0) : fmtN(400 + (hashA(x.id) % 9000)), cls: 'qrow' + (x.off ? ' off' : '') + (S.qsel === x.id ? ' on' : ''), swCls: 'sw sw-s' + (x.off ? '' : ' on'), pressed: x.off ? 'false' : 'true',
        chkLabel: chk ? (stale ? 'Check again · last ' : 'Checked ') + fmtD(chk) : 'Not checked yet', chkCls: 'qchk' + (chk && stale ? ' stale' : ''), open: function () { self.openQ(x.id); }, toggle: function () { self.toggleQ(x.id); }, show: S.qfilter === 'all' || (S.qfilter === 'off' ? x.off : S.qfilter === 'reported' ? rp > 0 : S.qfilter === 'dup' ? dps.length > 0 : S.qfilter === 'stale' ? stale : flag === S.qfilter) }; }).filter(function (x) { return x.show; });
    V.qCount = qrows.filter(function (x) { return !x.off; }).length + ' live of ' + qrows.length;
    var lv = { 1: 0, 2: 0, 3: 0 }; qrows.forEach(function (x) { if (!x.off) lv[Math.min(3, Math.max(1, x.d || 2))]++; }); var rnd = D.rules.rounds || 7, n1 = Math.round(rnd * 2 / 7), n3 = n1, need = { 1: n1, 2: rnd - n1 - n3, 3: n3 };
    V.qLevels = [1, 2, 3].map(function (L) { return { label: 'L' + L + ' ' + lv[L], cls: 'lvc' + (lv[L] < need[L] ? ' short' : ''), title: (L === 1 ? 'Easy' : L === 2 ? 'Medium' : 'Hard') + ': ' + lv[L] + ' live, a duel uses ' + need[L] }; });
    var shortL = [1, 2, 3].filter(function (L) { return lv[L] < need[L]; }); V.qLvShort = shortL.length > 0 && !V.qLow;
    V.qLvText = shortL.map(function (L) { return (L === 1 ? 'easy' : L === 2 ? 'medium' : 'hard') + ' (has ' + lv[L] + ', a duel uses ' + need[L] + ')'; }).join(', ') + ': too few, so duels borrow from the nearest level and the easy-to-hard climb flattens.';
    var needQ = D.rules.rounds; V.qLow = qrows.filter(function (x) { return !x.off; }).length < needQ; V.qLowText = 'Fewer than ' + needQ + ' live questions: players don’t see this topic until it has enough for one full duel.';
    V.qEmptyFilter = !V.qRows.length && S.qfilter !== 'all';

    V.hasQ = !!S.qsel && sec === 'questions'; var QF = S.qf || {}, qerr = S.qf ? this.qfErr() : '';
    var curQ = qrows.filter(function (x) { return x.id === S.qsel; })[0] || {};
    var qty = QF.type || 'text', qmax = qty === 'photo_text' ? LIM.qPhoto : LIM.q, qideal = qty === 'photo_text' ? LIM.qPhotoIdeal : LIM.qIdeal, cA = function (v) { return counter(String(v || '').trim().length, LIM.aIdeal, LIM.a); };
    V.qf = { types: QTYPES.map(function (t) { return { label: t[1], cls: 'sg' + (qty === t[0] ? ' on' : ''), on: qty === t[0], pick: function () { self.qfSet('type', t[0]); } }; }), isText: qty === 'text', hasPhoto: qty !== 'text', needsQ: qty !== 'photo', img: QF.img ? imgUrlA(QF.img) : '', hasImg: !!QF.img, noImg: !QF.img, imgBg: QF.img ? "url('" + imgUrlA(QF.img) + "')" : 'none', alt: QF.alt || '', imgUrl: QF.imgUrl || '',
      onAlt: function (e) { self.qfSet('alt', String(e.target.value).slice(0, 120)); }, onImgUrl: function (e) { self.qfSet('imgUrl', String(e.target.value).slice(0, 400)); }, clearImg: function () { self.qfSet('img', ''); },
      cq: counter(String(QF.q || '').trim().length, qideal, qmax), ca: cA(QF.a), cw1: cA(QF.w1), cw2: cA(QF.w2), cw3: cA(QF.w3), qHint: qty === 'photo_text' ? 'Keep it short: the photo takes the space. Best under ' + LIM.qPhotoIdeal + ' characters.' : 'Best under ' + LIM.qIdeal + ' characters (3 lines on a phone).',
      qtext: QF.q || "", a: QF.a, w1: QF.w1, w2: QF.w2, w3: QF.w3, err: qerr, hasErr: !!qerr, canSave: !qerr, cantSave: !!qerr, edited: !!curQ.edited, isNew: !!curQ.isNew, audio: !!curT.audio, id: S.qsel, acc: curQ.isNew || accOf(S.qsel || 'x', curQ.d || 2) == null ? 'No data yet' : accOf(S.qsel || 'x', curQ.d || 2) + '% answer it right',
      onQ: function (e) { self.qfSet('q', String(e.target.value).slice(0, 140)); }, onA: function (e) { self.qfSet('a', String(e.target.value).slice(0, 60)); }, onW1: function (e) { self.qfSet('w1', String(e.target.value).slice(0, 60)); }, onW2: function (e) { self.qfSet('w2', String(e.target.value).slice(0, 60)); }, onW3: function (e) { self.qfSet('w3', String(e.target.value).slice(0, 60)); },
      diffs: [[1, 'Easy'], [2, 'Medium'], [3, 'Hard']].map(function (d) { return { label: d[1], cls: 'sg' + (QF.d === d[0] ? ' on' : ''), on: QF.d === d[0], pick: function () { self.qfSet('d', d[0]); } }; }), offLabel: curQ.off ? 'Switch on' : 'Switch off', toggle: function () { self.toggleQ(S.qsel); } };
    if (V.hasQ) { var MT = this.qMeta(S.qsel) || { hist: [] }, qd = this.dupsOf(QF.q, QF.a, S.qsel, 0.6);
      V.qf.chk = MT.checked ? 'Last checked ' + fmtD(MT.checked) + (MT.by ? ' by ' + MT.by : '') : 'Never checked in the admin'; V.qf.chkCls = 'note qchk-l' + (!MT.checked || Date.now() - MT.checked > 182 * 864e5 ? ' stale' : '');
      V.qf.hist = (MT.hist || []).slice(0, 6).map(function (h) { return { when: fmtD(h.t), who: h.who, what: h.what }; }); V.qf.hasHist = V.qf.hist.length > 0; V.qf.noHist = !V.qf.hasHist;
      V.qf.dups = qd.map(function (d) { return { q: d.q, topic: d.topic, pct: Math.round(d.sc * 100) + '%', open: function () { self.setState({ qt: d.tid }); self.openQ(d.id); } }; }); V.qf.hasDup = qd.length > 0; }
    var IM = S.imp; V.hasImp = !!IM && sec === 'questions';
    if (V.hasImp) { var rows = this.impParse(), nOk = 0, nSkip = 0;
      V.imp = { text: IM.text || '', onText: function (e) { self.impSet('text', String(e.target.value).slice(0, 200000)); }, similar: !!IM.similar, simCls: 'sw sw-s' + (IM.similar ? ' on' : ''), simPressed: IM.similar ? 'true' : 'false', toggleSim: function () { self.impSet('similar', !IM.similar); }, topic: curT.name,
        rows: rows.slice(0, 200).map(function (r) { var take = !r.err && !r.inBatch && (IM.similar || !r.strong); if (take) nOk++; else nSkip++;
          return { n: r.n, q: r.f.q || (r.f.img ? '(photo)' : '(empty)'), a: r.f.a, cls: 'imp-r' + (r.err ? ' bad' : !take ? ' skip' : r.dup.length ? ' warn' : ' ok'),
            msg: r.err ? r.err : r.inBatch ? 'Same as a row above: skipped' : r.dup.length ? (r.strong && !IM.similar ? 'Skipped, already in ' : 'Similar to one in ') + r.dup[0].topic + ': “' + r.dup[0].q + '”' : 'Ready' }; }) };
      V.imp.hasRows = rows.length > 0; V.imp.noRows = !rows.length; V.imp.summary = rows.length ? nOk + ' ready · ' + nSkip + ' skipped' : ''; V.imp.cta = nOk ? 'Add ' + nOk + ' to ' + curT.name : 'Nothing to add yet'; V.imp.cant = !nOk; }

    // dashboard (simulated)
    var r = rngA(20261029), days = [], mx = 0;
    V.sec = sec;
    for (var i = 13; i >= 0; i--) { var dt = new Date(Date.now() - i * 864e5), v = Math.round(1800 + 900 * Math.sin(i / 2.2) + r() * 500 + (dt.getDay() === 6 ? 900 : dt.getDay() === 0 || dt.getDay() === 5 ? 500 : 0)); days.push({ v: v, d: dt }); mx = Math.max(mx, v); }
    var today = days[days.length - 1].v;
    V.kpis = [
      { k: 'Daily players', v: fmtN(today), d: '+' + Math.round((today / days[days.length - 8].v - 1) * 100) + '% vs last week', up: true },
      { k: 'Duels today', v: fmtN(Math.round(today * 4.2)), d: '4.2 per player', up: true },
      { k: 'Questions answered', v: fmtN(Math.round(today * 4.2 * 7)), d: '68% right on average', up: true },
      { k: 'Day-1 retention', v: '41%', d: 'Target 40%', up: true },
      { k: 'Day-7 retention', v: '17%', d: 'Target 20%', up: false },
      { k: 'Ad revenue (est.)', v: '€' + fmtN(Math.round(today * 0.031)), d: 'eCPM €4.10', up: true }
    ].map(function (x) { return Object.assign(x, { dCls: 'kd' + (x.up ? ' up' : ' down') }); });
    V.bars = days.map(function (x, i) { var h = Math.round(100 * x.v / mx); return { h: h, label: DAYS[x.d.getDay()].charAt(0), val: fmtN(x.v), cls: 'bar' + (i === days.length - 1 ? ' today' : '') + (x.d.getDay() === 6 ? ' sat' : ''), tip: DAYS[x.d.getDay()] + ' ' + x.d.getDate() + '.: ' + fmtN(x.v) + ' players' }; });
    V.modes = [{ k: 'Duel', v: 58, c: 'm-cl' }, { k: 'Floor duel', v: 17, c: 'm-xm' }, { k: 'vs Computer', v: 15, c: 'm-cpu' }, { k: 'Private rooms', v: 10, c: 'm-room' }].map(function (x) { return Object.assign(x, { w: x.v, label: x.v + '%', cls: 'mbar ' + x.c }); });
    V.countries = [['Slovenia', 31], ['Croatia', 14], ['Germany', 11], ['Italy', 8], ['Austria', 6], ['Other', 30]].map(function (x) { return { k: x[0], v: x[1] + '%', w: x[1] }; });
    V.live = [{ k: 'Duels now', v: fmtN(Math.round(today / 30)) }, { k: 'Most played topic', v: 'Pop Music' }, { k: 'Hardest topic', v: 'Classical tunes · 51%' }, { k: 'Open question reports', v: '' }];
    var openRep = this.reportList().filter(function (x) { return x.status === 'open'; }).length;
    V.repBadge = openRep; V.hasRepBadge = openRep > 0; V.live[3].v = String(openRep);

    if (LIVE) { this.netDash(V); this.netRows(V, D, S); }

    // players
    var q = S.q.trim().toLowerCase(), list = this.playerList();
    var filt = list.filter(function (p) { return (!q || p.name.toLowerCase().indexOf(q) >= 0) && (S.filter === 'all' || (S.filter === 'banned' ? p.banned : S.filter === 'reported' ? p.reports > 0 : true)); });
    V.q = S.q; V.playerCount = filt.length + ' of ' + list.length + ' players';
    V.filters = [['all', 'All'], ['reported', 'Reported'], ['banned', 'Banned']].map(function (f) { return { label: f[1], cls: 'sg' + (S.filter === f[0] ? ' on' : ''), on: S.filter === f[0], pick: function () { self.setState({ filter: f[0] }); } }; });
    var now = Date.now();
    V.players = filt.slice(0, 40).map(function (p) { return { name: p.name, flag: FLAGS[p.cc] || FLAGS.XX, level: 'Lv ' + p.level, league: p.league, coins: fmtN(p.coins), games: fmtN(p.games), last: ago(now - p.last), real: p.real, status: p.banned ? 'Banned' : p.muted ? 'Muted' : 'Active', stCls: 'pill ' + (p.banned ? 'p-ban' : p.muted ? 'p-mute' : 'p-ok'), cls: 'prow' + (S.sel === p.name ? ' on' : ''), open: function () { self.setState({ sel: p.name }); } }; });
    var sp = list.filter(function (p) { return p.name === S.sel; })[0];
    V.hasSel = !!sp;
    if (sp) V.sel = { name: sp.name, flag: FLAGS[sp.cc] || FLAGS.XX, real: sp.real, realNote: sp.real ? 'This is the profile saved in this browser: granted coins really arrive.' : LIVE ? (sp.bot ? 'Computer player.' : sp.under15 ? 'Real player, under 15.' : 'Real player.') : 'Simulated player.', stats: [{ k: 'Level', v: sp.level }, { k: 'League', v: sp.league }, { k: 'Coins', v: fmtN(sp.coins) }, { k: 'Games', v: fmtN(sp.games) }, { k: 'Wins', v: fmtN(sp.wins) }, { k: 'Reports', v: sp.reports }], joined: 'Joined ' + ago(now - sp.joined), banLabel: sp.banned ? 'Unban' : 'Ban player', banCls: sp.banned ? 'btn b-sec' : 'btn b-danger', muteLabel: sp.muted ? 'Unmute reactions' : 'Mute reactions', canGrant: admin, grant: S.grant };

    // reports
    V.reports = this.reportList().map(function (rp) { var open = rp.status === 'open', tid = rp.tid || rp.qid.replace(/-n?\d+$/, ''); return { q: rp.q, qid: rp.qid, reason: rp.reason, by: rp.by, n: rp.n > 1 ? rp.n + ' players' : '1 player', real: rp.real, when: ago(now - rp.t), open: open, statusLabel: { dismissed: 'Dismissed', fixed: 'Fixed', disabled: 'Switched off' }[rp.status] || 'Open', stCls: 'pill ' + (open ? 'p-open' : 'p-ok'), cls: 'rep' + (open ? '' : ' done'),
      dismiss: function () { self.actReport(rp, 'dismissed'); }, disable: function () { self.actReport(rp, 'disabled'); }, edit: function () { self.actReport(rp, 'fixed'); self.setState({ sec: 'questions', qt: tid }, function () { self.openQ(rp.qid); }); } }; });

    V.noReports = LIVE && !V.reports.length;

    // audit
    V.log = this.store.log.slice(0, 60).map(function (l) { return { when: ago(now - l.t), who: l.who, role: l.role === 'admin' ? 'Admin' : l.role === 'mod' ? 'Moderator' : '', what: l.what }; });
    V.hasLog = V.log.length > 0; V.noLog = !V.hasLog;
    return V;
  }
}

export default Component;
