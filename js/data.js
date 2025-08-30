import { attributeDescriptions, ctaCopy } from './content.js';

// Assessment data
const attributes = Object.entries(attributeDescriptions).map(([name, data]) => ({
    name,
    description: data.shortDesc,
    category: ["Spiritual", "Nutritional", "Physical", "Emotio-Psycho-Rational", "Legendarial"].includes(name) 
        ? "inherent" 
        : "coherent"
}));

const ratingOptions = [
    { stars: "⭐", label: "Needs Support", description: "This area requires immediate attention and support", value: 1 },
    { stars: "⭐⭐", label: "Taking Steps", description: "You're making progress but need more consistency", value: 2 },
    { stars: "⭐⭐⭐", label: "Feeling Empowered", description: "You're doing well and feel confident in this area", value: 3 },
    { stars: "⭐⭐⭐⭐", label: "At Your Well-Being State", description: "This area is thriving and supporting your overall wellness", value: 4 }
];

export { attributes, ratingOptions, attributeDescriptions, ctaCopy };