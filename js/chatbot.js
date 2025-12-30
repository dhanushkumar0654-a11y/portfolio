// Chatbot logic attached to window
class Chatbot {
    constructor(data) {
        this.data = data;
        this.corpus = this.buildCorpus(data);
    }

    // "Vector Database" - Flattening data into searchable chunks
    buildCorpus(data) {
        const chunks = [];

        // Add Personal Info & Objective
        chunks.push({
            text: `My name is ${data.personal.name}. I am a ${data.personal.role}. ${data.personal.about} My objective is: ${data.objective}`,
            tags: ['name', 'role', 'about', 'who', 'background', 'objective', 'goal']
        });

        // Add Education
        if (data.academic) {
            chunks.push({
                text: `I am studying for a ${data.academic.degree} at ${data.academic.institution}. My CGPA is ${data.academic.cgpa}. Graduation Year: ${data.academic.year}.`,
                tags: ['education', 'degree', 'university', 'college', 'cgpa', 'study', 'academic']
            });
        }

        // Add Learning
        if (data.learning) {
            chunks.push({
                text: `I am currently learning: ${data.learning.join('. ')}.`,
                tags: ['learning', 'focus', 'studying', 'current']
            });
        }

        // Add Attributes/Soft Skills
        if (data.skills.soft_skills) {
            chunks.push({
                text: `My soft skills include: ${data.skills.soft_skills.join(', ')}.`,
                tags: ['soft', 'skills', 'attributes', 'personality', 'strengths']
            });
        }

        // Add Skills
        Object.entries(data.skills).forEach(([category, skills]) => {
            if (category === 'soft_skills') return; // Handled above
            chunks.push({
                text: `I am skilled in ${category.replace('_', ' ')}: ${skills.join(', ')}.`,
                tags: ['skills', 'tech', 'stack', 'languages', category]
            });
        });

        // Add Projects
        data.projects.forEach(p => {
            chunks.push({
                text: `I worked on the ${p.title} (${p.category}). Description: ${p.description}. Tech Stack: ${p.tech.join(', ')}.`,
                tags: ['project', 'work', 'built', p.title.toLowerCase()]
            });
        });

        return chunks;
    }

    // "Retrieval" - Simple Cosine Similarity Simulator (Keyword Overlap)
    retrieveContext(query) {
        const tokens = query.toLowerCase().split(/[^\w]+/);

        // Score each chunk
        const scoredChunks = this.corpus.map(chunk => {
            let score = 0;
            const chunkTextLower = chunk.text.toLowerCase();

            // Check for tag matches (High weight)
            chunk.tags.forEach(tag => {
                if (tokens.includes(tag.toLowerCase())) score += 5;
            });

            // Check for direct word matches (Low weight)
            tokens.forEach(token => {
                if (token.length > 3 && chunkTextLower.includes(token)) score += 1;
            });

            // Context window bonus (if query asks about "education" explicitly)
            if ((query.includes('education') || query.includes('college')) && chunk.tags.includes('education')) score += 10;
            if ((query.includes('project')) && chunk.tags.includes('project')) score += 5;

            return { chunk, score };
        });

        // Sort by score
        scoredChunks.sort((a, b) => b.score - a.score);

        // Return top match if score > 0
        return scoredChunks[0].score > 0 ? scoredChunks[0].chunk.text : null;
    }

    // "Generation" - Template based response
    generateResponse(query) {
        const context = this.retrieveContext(query);

        if (context) {
            return `Based on my profile: ${context}`;
        } else {
            // Default Fallback
            return "I can tell you about my Projects, Education, Frontend skills, or Career Objective. Ask away!";
        }
    }
}

window.Chatbot = Chatbot;
