// Optimized attribute descriptions (under 140 characters)
const attributeDescriptions = {
    "Spiritual": {
        question: "How connected do you feel to your values, purpose, or spiritual beliefs?",
        tips: "Consider whether you feel guided by a deeper sense of meaning, inner peace, or moral compass in daily life.",
        shortDesc: "Explore connection to values, purpose, and spiritual beliefs.",
        insights: {
            1: "Needs Support – Significant challenges in spiritual connection and meaning.",
            2: "Taking Steps – Actively exploring spiritual purpose and inner guidance.",
            3: "Empowered – Confident in spiritual values and personal meaning.",
            4: "Well-Being State – Deeply connected to purpose and spiritual beliefs."
        }
    },
    "Nutritional": {
        question: "How well do your eating habits support your health and energy needs?",
        tips: "Think about food quality, balance, hydration, and whether you eat in a way that sustains your well-being.",
        shortDesc: "Assess nutrition's role in supporting health and energy.",
        insights: {
            1: "Needs Support – Significant nutritional challenges affecting health.",
            2: "Taking Steps – Actively improving eating habits and nutrition.",
            3: "Empowered – Consistent, healthy eating supporting well-being.",
            4: "Well-Being State – Optimal nutrition fully supporting health."
        }
    },
    "Physical": {
        question: "How would you describe your current physical health?",
        tips: "Include energy levels, fitness, mobility, and absence or presence of illness or pain.",
        shortDesc: "Evaluate overall physical health and vitality.",
        insights: {
            1: "Needs Support – Significant physical health challenges.",
            2: "Taking Steps – Actively working on physical wellness.",
            3: "Empowered – Consistent physical health maintenance.",
            4: "Well-Being State – Excellent physical health and vitality."
        }
    },
    "Emotio-Psycho-Rational": {
        question: "How well do you manage emotions, thoughts, and decision-making?",
        tips: "Consider emotional stability, stress coping, self-talk, and clarity in judgment.",
        shortDesc: "Assess emotional intelligence and mental clarity.",
        insights: {
            1: "Needs Support – Significant emotional and mental challenges.",
            2: "Taking Steps – Actively developing emotional management skills.",
            3: "Empowered – Consistent emotional intelligence and clear thinking.",
            4: "Well-Being State – Exceptional emotional and mental well-being."
        }
    },
    "Legendarial": {
        question: "How clear and fulfilled do you feel in your life's purpose and legacy?",
        tips: "Reflect on whether your actions align with your long-term goals and how you contribute beyond yourself.",
        shortDesc: "Explore life purpose and meaningful contribution.",
        insights: {
            1: "Needs Support – Unclear sense of purpose and legacy.",
            2: "Taking Steps – Actively exploring personal purpose.",
            3: "Empowered – Consistent alignment with life purpose.",
            4: "Well-Being State – Clear, impactful life purpose and legacy."
        }
    },
    "Religio-Traditio-Cultural": {
        question: "How well do your traditions, beliefs, and cultural identity support your well-being?",
        tips: "Consider harmony between your personal values and the traditions or culture you engage with.",
        shortDesc: "Reflect on cultural traditions and personal values.",
        insights: {
            1: "Needs Support – Significant cultural and traditional disconnection.",
            2: "Taking Steps – Actively exploring cultural identity.",
            3: "Empowered – Consistent cultural and traditional alignment.",
            4: "Well-Being State – Deep, meaningful cultural connection."
        }
    },
    "Financial": {
        question: "How secure and confident do you feel about your financial situation?",
        tips: "Include income stability, ability to meet needs, savings, and financial planning.",
        shortDesc: "Assess financial security and confidence.",
        insights: {
            1: "Needs Support – Significant financial challenges.",
            2: "Taking Steps – Actively improving financial situation.",
            3: "Empowered – Consistent financial stability.",
            4: "Well-Being State – Excellent financial security and planning."
        }
    },
    "Environmental": {
        question: "How supportive is your physical environment for your health and well-being?",
        tips: "Think about home, workplace, access to nature, and safety in your surroundings.",
        shortDesc: "Evaluate environmental support for well-being.",
        insights: {
            1: "Needs Support – Challenging physical environment.",
            2: "Taking Steps – Actively improving environmental conditions.",
            3: "Empowered – Consistent supportive environment.",
            4: "Well-Being State – Optimal, nurturing physical environment."
        }
    },
    "Socio-Relational": {
        question: "How strong and supportive are your personal and professional relationships?",
        tips: "Consider trust, communication, and sense of belonging in your relationships.",
        shortDesc: "Assess relationship strength and support.",
        insights: {
            1: "Needs Support – Significant relationship challenges.",
            2: "Taking Steps – Actively developing relationship skills.",
            3: "Empowered – Consistent strong relationships.",
            4: "Well-Being State – Exceptional relational well-being."
        }
    },
    "Occupational": {
        question: "How satisfied and engaged are you in your current work or daily role?",
        tips: "Reflect on fulfillment, work-life balance, and whether your role aligns with your skills and passions.",
        shortDesc: "Evaluate work satisfaction and engagement.",
        insights: {
            1: "Needs Support – Significant occupational challenges.",
            2: "Taking Steps – Actively improving work satisfaction.",
            3: "Empowered – Consistent work fulfillment.",
            4: "Well-Being State – Exceptional occupational well-being."
        }
    }
};

// Call-to-Action (CTA) copy
const ctaCopy = {
    start: "Take the Assessment",
    next: "Continue Your Assessment",
    back: "Previous Question",
    submit: "Get Your Personalized Report",
    download: "Download Full Assessment",
    book: "Schedule Your Well-Being Consultation"
};

export { attributeDescriptions, ctaCopy };
