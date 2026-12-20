
export function normalizeSubject(subject: string, topic: string = '', question: string = ''): string {
    const s = String(subject || '').toLowerCase().trim();
    const t = String(topic || '').toLowerCase().trim();
    const q = String(question || '').toLowerCase().trim();
    const context = `${s} ${t} ${q}`;

    // 0. Preserve HSST Core Subjects (Exact or very close matches in subject field)
    const hsstSubjects = [
        "Mathematics", "Botany", "Zoology", "Economics", "Political Science", 
        "Statistics", "Geography", "Sanskrit", "Kannada", "Philosophy", 
        "Psychology", "Commerce", "Physical Education", "Music", "Arabic", "Hindi", "Sociology"
    ];
    
    for (const hsstSub of hsstSubjects) {
        if (s === hsstSub.toLowerCase() || s.includes(hsstSub.toLowerCase())) {
            return hsstSub;
        }
    }

    // 1. Core Subject Mapping
    if (context.includes('renaissance') || context.includes('നവോത്ഥാനം')) return "Kerala History / Renaissance";
    if (context.includes('kerala history') || context.includes('കേരള ചരിത്രം')) return "Kerala History";
    if (context.includes('kerala geo') || context.includes('കേരള ഭൂമിശാസ്ത്രം') || context.includes('river') || context.includes('district')) {
        if (context.includes('kerala')) return "Kerala Geography";
    }
    if (context.includes('kerala gk') || context.includes('കേരള സംബന്ധിയായ') || context.includes('kerala specific')) return "Kerala Specific GK";
    
    if (context.includes('indian history') || context.includes('ഇന്ത്യൻ ചരിത്രം') || context.includes('freedom struggle')) return "Indian History";
    if (context.includes('indian geo') || context.includes('ഇന്ത്യൻ ഭൂമിശാസ്ത്രം') || context.includes('himalaya') || context.includes('ganga') || context.includes('world geography')) return "Indian Geography";
    if (context.includes('polity') || context.includes('const') || context.includes('ഭരണഘടന') || context.includes('article') || context.includes('panchayat') || context.includes('administration')) return "Indian Polity / Constitution";
    if (context.includes('economy') || context.includes('സാമ്പത്തിക') || context.includes('gdp') || context.includes('budget')) return "Indian Economy";
    
    if (context.includes('nursing') || context.includes('health') || context.includes('pharmacology') || context.includes('blood bank')) return "Nursing Science / Health Care";
    if (context.includes('electrical') || context.includes('power system') || context.includes('circuit')) return "Physics";
    if (context.includes('civil') || context.includes('structural') || context.includes('construction')) return "Physics";
    if (context.includes('mechanical') || context.includes('thermodynamics') || context.includes('fitting') || context.includes('turner')) return "Physics";
    if (context.includes('teaching') || context.includes('pedagogy') || context.includes('education')) return "Educational Psychology / Pedagogy";
    
    if (context.includes('biology') || context.includes('ജീവശാസ്ത്രം') || context.includes('life science') || context.includes('cell') || context.includes('human body') || context.includes('anatomy') || context.includes('physiology') || context.includes('botany') || context.includes('zoology')) return "Biology / Life Science";
    if (context.includes('chemistry') || context.includes('രസതന്ത്രം') || context.includes('element') || context.includes('formula') || context.includes('organic') || context.includes('inorganic')) return "Chemistry";
    if (context.includes('physics') || context.includes('ഭൗതികശാസ്ത്രം') || context.includes('motion') || context.includes('energy') || context.includes('mechanics') || context.includes('electromagnetism')) return "Physics";
    if (context.includes('gen science') || context.includes('ശാസ്ത്രം') || context.includes('tech') || context.includes('space')) return "General Science / Science & Tech";
    
    if (context.includes('math') || context.includes('arithmetic') || context.includes('ഗണിതം') || context.includes('percentage') || context.includes('interest') || context.includes('algebra') || context.includes('calculus')) return "Quantitative Aptitude";
    if (context.includes('reasoning') || context.includes('logic') || context.includes('mental') || context.includes('coding-decoding')) return "Reasoning / Mental Ability";
    
    if (context.includes('english') || context.includes('ഇംഗ്ലീഷ്')) return "English";
    if (context.includes('malayalam') || context.includes('മലയാളം')) return "Malayalam";
    if (context.includes('computer') || context.includes('it') || context.includes('cyber') || context.includes('ഇൻഫർമേഷൻ')) return "Computer Science / IT / Cyber Laws";
    if (context.includes('current affairs') || context.includes('നടപ്പ് കാര്യങ്ങൾ')) return "Current Affairs";
    if (context.includes('arts') || context.includes('culture') || context.includes('sports') || context.includes('കായികം')) return "Arts, Culture & Sports";
    if (context.includes('environment') || context.includes('പരിസ്ഥിതി')) return "Environment";
    
    return subject || "General Knowledge";
}

/**
 * Enhanced option parser that unwraps multiple layers of stringification.
 */
export const smartParseOptions = (raw: any): string[] => {
    if (!raw) return [];
    
    const unwrap = (val: any): any => {
        if (Array.isArray(val)) {
            // If it's an array with one string that looks like a stringified array, unwrap it
            if (val.length === 1 && typeof val[0] === 'string') {
                return unwrap(val[0]);
            }
            return val;
        }
        if (typeof val === 'string') {
            const trimmed = val.trim();
            // Handle various stringified formats: "[...]", "\"[...]\"", etc.
            if (trimmed.startsWith('[') || trimmed.startsWith('"[')) {
                try {
                    let cleaned = trimmed;
                    // Remove outer quotes if they exist and it's double stringified
                    if (cleaned.startsWith('"') && cleaned.endsWith('"')) {
                        cleaned = cleaned.slice(1, -1).replace(/\\"/g, '"');
                    }
                    const parsed = JSON.parse(cleaned);
                    return unwrap(parsed);
                } catch (e) {
                    // If JSON.parse fails, try a manual split if it looks like a pipe-separated list
                    const cleanOpt = (s: string) => s.trim().replace(/^[\[\{\"\']+|[\]\}\"\']+$/g, '').replace(/^(?:\(?[A-Da-d1-4]\)|[A-Da-d1-4][\.\)\:\-])\s+/, '').trim(); const labelled = trimmed.split(/\s*(?:^|\s)(?:\(?[A-Da-d1-4]\)|[A-Da-d1-4][\.\)])\s+/).map(cleanOpt).filter(Boolean); if (labelled.length >= 3 && labelled.length <= 5 && /[A-Da-d1-4][\.\)]/.test(trimmed)) return labelled; for (const sep of [/\s*\|\s*/, /\s*;\s*/, /\s*\n\s*/, /\s*,\s+/, /\s*,\s*/]) { const parts = trimmed.replace(/^[\[\{]|[\]\}]$/g, '').split(sep).map(cleanOpt).filter(Boolean); if (parts.length >= 3 && parts.length <= 5) return parts; }
                    return trimmed;
                }
            }
            // Handle pipe-separated strings
            const cleanOpt = (s: string) => s.trim().replace(/^[\[\{\"\']+|[\]\}\"\']+$/g, '').replace(/^(?:\(?[A-Da-d1-4]\)|[A-Da-d1-4][\.\)\:\-])\s+/, '').trim(); const labelled = trimmed.split(/\s*(?:^|\s)(?:\(?[A-Da-d1-4]\)|[A-Da-d1-4][\.\)])\s+/).map(cleanOpt).filter(Boolean); if (labelled.length >= 3 && labelled.length <= 5 && /[A-Da-d1-4][\.\)]/.test(trimmed)) return labelled; for (const sep of [/\s*\|\s*/, /\s*;\s*/, /\s*\n\s*/, /\s*,\s+/, /\s*,\s*/]) { const parts = trimmed.replace(/^[\[\{]|[\]\}]$/g, '').split(sep).map(cleanOpt).filter(Boolean); if (parts.length >= 3 && parts.length <= 5) return parts; }
        }
        return val;
    };

    const final = unwrap(raw);
    if (Array.isArray(final)) return final.map(String).filter(s => s.trim() !== '');
    if (typeof final === 'string') {
        const trimmed = final.trim();
        if (trimmed === '') return [];
        return [trimmed];
    }
    return [];
};
