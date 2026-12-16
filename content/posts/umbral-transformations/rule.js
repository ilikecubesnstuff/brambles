// Credit goes to Oliver Balfour
// https://blog.oliverbalfour.com/javascript/2016/03/19/1d-perlin-noise.html

const ruleSettings = JSON.parse(document.getElementById("rule-settings").textContent);

var M = 4294967296, // a - 1 should be divisible by m's prime factors
    A = 1664525, // c and m should be co-prime
    C = 1,
    seed = 0;

function rand() {
    seed = (A * seed + C) % M;
    return seed / M;
}

// Skew random sampling to favor values near 0 and 1, which makes the noise more interesting.
function rand_skewed() {
    return (Math.cos(rand() * Math.PI) + 1) / 2;
}

// Use Catmull-Rom spline interpolation instead of cosine interpolation.
function interpolate(p0, p1, p2, p3, t) {
    return 0.5 * (2 * p1 + (p2 - p0) * t
        + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t ** 2
        + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3);
}

function interpolated_noise(samples, frequency, phase) {
    // Catmull-Rom can overshoot its control points by up to 25%.
    const values = Array.from({ length: Math.ceil(frequency + phase) + 1 }, () => (rand_skewed() - 0.5) * 0.8);
    return Array.from({ length: samples + 1 }, (_, i) => {
        const position = i / samples * frequency + phase;
        const cell = Math.min(Math.floor(position), values.length - 2);
        const p0 = values[Math.max(cell - 1, 0)];
        const p3 = values[Math.min(cell + 2, values.length - 1)];
        return interpolate(p0, values[cell], values[cell + 1], p3, position - cell);
    });
}

function combined_noise(samples, settings, phase) {
    const noise = Array(samples + 1).fill(0);
    let amplitude = 1;
    let totalAmplitude = 0;
    for (let octave = 0; octave < settings.octaves; octave++) {
        const values = interpolated_noise(samples, settings.frequency * 2 ** octave, phase);
        for (let i = 0; i <= samples; i++) {
            noise[i] += amplitude * values[i];
        }
        totalAmplitude += amplitude;
        amplitude *= settings.persistence;
    }

    return noise.map(value => settings.offset + settings.amplitude * value / totalAmplitude);
}

function sample_rule_noise(samples, settings, phase) {
    const { envelope, output: { height, margin } } = ruleSettings;
    const maxHeight = (height - 2 * margin) / 2 - 5;
    for (let attempt = 0; attempt < 100; attempt++) {
        const profile = combined_noise(samples, settings, phase);
        let valid = true;
        const result = profile.map((value, i) => {
            const x = i / (profile.length - 1);
            const weight = (1 + Math.cos(2 * Math.PI * (x - 0.5))) / 2;
            const height = envelope.edgeHeight + weight * value;
            if (!Number.isFinite(value) || !Number.isFinite(height) || !Number.isFinite(maxHeight)) {
                throw new Error("Rule noise and dimensions must be finite");
            }
            if (value < 0 || height > maxHeight) {
                valid = false;
            }
            return height;
        });
        if (valid) {
            return result;
        }
    }
    throw new Error("Could not generate rule noise within the rule height after 100 attempts");
}

function draw_polygon(svg, values, color, side, shape) {
    const { width, height, margin } = ruleSettings.output;
    const middle = height / 2;
    const points = [];
    for (let i = 0; i < values.length; i++) {
        const x = margin + i / (values.length - 1) * (width - 2 * margin);
        const y = middle + (side === "top" ? -values[i] : values[i]);
        if (shape === "discrete" && i > 0) {
            const previousX = margin + (i - 1) / (values.length - 1) * (width - 2 * margin);
            const previousY = middle + (side === "top" ? -values[i - 1] : values[i - 1]);
            const boundaryX = (previousX + x) / 2;
            points.push(`${boundaryX},${previousY}`, `${boundaryX},${y}`);
        } else {
            points.push(`${x},${y}`);
        }
    }
    if (shape === "discrete") {
        const lastY = middle + (side === "top" ? -values.at(-1) : values.at(-1));
        points.push(`${width - margin},${lastY}`);
    }
    points.push(`${width - margin},${middle}`, `${margin},${middle}`);
    const polygon = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
    polygon.setAttribute("points", points.join(" "));
    polygon.setAttribute("fill", color);
    svg.append(polygon);
}


function create_fancy_hrule(svg, index) {
    const style = svg.dataset.style;
    if (!/^[brp]{2}$/.test(style)) {
        throw new Error('Rule style must contain two characters from "b", "r", and "p"');
    }

    // Replace the SVG contents with a new rule based on the style and index
    svg.setAttribute("viewBox", `0 0 ${ruleSettings.output.width} ${ruleSettings.output.height}`);
    svg.replaceChildren();

    seed = index;
    switch (style[0]) {
        case "r":
            draw_polygon(svg, sample_rule_noise(ruleSettings.continuous.samples, ruleSettings.continuous, 0), ruleSettings.continuous.color, "top", "continuous");
            break;
        case "p":
            draw_polygon(svg, sample_rule_noise(ruleSettings.trapezoidal.steps, ruleSettings.trapezoidal, 0.5), ruleSettings.trapezoidal.color, "top", "trapezoidal");
            break;
        case "b":
            draw_polygon(svg, sample_rule_noise(ruleSettings.discrete.steps, ruleSettings.discrete, 0.5), ruleSettings.discrete.color, "top", "discrete");
            break;
    }
    switch (style[1]) {
        case "r":
            draw_polygon(svg, sample_rule_noise(ruleSettings.continuous.samples, ruleSettings.continuous, 0), ruleSettings.continuous.color, "bottom", "continuous");
            break;
        case "p":
            draw_polygon(svg, sample_rule_noise(ruleSettings.trapezoidal.steps, ruleSettings.trapezoidal, 0.5), ruleSettings.trapezoidal.color, "bottom", "trapezoidal");
            break;
        case "b":
            draw_polygon(svg, sample_rule_noise(ruleSettings.discrete.steps, ruleSettings.discrete, 0.5), ruleSettings.discrete.color, "bottom", "discrete");
            break;
    }
}

document.querySelectorAll("svg.world-rule").forEach(create_fancy_hrule);
