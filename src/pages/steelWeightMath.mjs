export const STEEL_DENSITY_KG_M3 = 7850;
export const KG_PER_POUND = 0.45359237;
export const DIMENSION_UNITS = {
  imperial: ["ft", "in"],
  metric: ["m", "cm", "mm"],
};

const METRES_PER_UNIT = { ft: 0.3048, in: 0.0254, m: 1, cm: 0.01, mm: 0.001 };

export const FIELD_LABELS = {
  length: "Length",
  width: "Width",
  height: "Height",
  thickness: "Thickness",
  diameter: "Diameter",
};

export const STEEL_SHAPES = {
  plate: { label: "Plate", fields: ["length", "width", "thickness"] },
  flat: { label: "Flat Bar", fields: ["length", "width", "thickness"] },
  round: { label: "Round Bar", fields: ["length", "diameter"] },
  pipe: { label: "Pipe", fields: ["length", "diameter", "thickness"] },
  hss_square: { label: "HSS Square", fields: ["length", "width", "thickness"] },
  hss_rect: { label: "HSS Rectangular", fields: ["length", "width", "height", "thickness"] },
  angle: { label: "Angle (L)", fields: ["length", "width", "height", "thickness"] },
};

function parseScalar(text) {
  if (/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return Number(text);
  const fraction = /^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/.exec(text);
  if (!fraction) return NaN;
  const [, whole, numeratorText, denominatorText] = fraction;
  const numerator = Number(numeratorText);
  const denominator = Number(denominatorText);
  if (![numerator, denominator].every(Number.isSafeInteger)
    || denominator === 0 || (whole && numerator >= denominator)) return NaN;
  return Number(whole ?? 0) + numerator / denominator;
}

export function parseDimension(input, unit) {
  const text = input.trim().replaceAll("′", "'").replaceAll("″", '"')
    .replaceAll("’", "'").replaceAll("”", '"');
  if (!Object.hasOwn(METRES_PER_UNIT, unit)) return null;

  let meters;
  if (DIMENSION_UNITS.imperial.includes(unit) && /['"]/.test(text)) {
    const compound = /^(\d+)\s*'\s*([^'"]+)\s*"$/.exec(text);
    if (compound) {
      const inches = parseScalar(compound[2].trim());
      if (!Number.isFinite(inches) || inches < 0 || inches >= 12) return null;
      meters = Number(compound[1]) * METRES_PER_UNIT.ft + inches * METRES_PER_UNIT.in;
    } else {
      const single = /^([^'"]+)\s*(['"])$/.exec(text);
      if (!single) return null;
      meters = parseScalar(single[1].trim()) * METRES_PER_UNIT[single[2] === "'" ? "ft" : "in"];
    }
  } else {
    meters = parseScalar(text) * METRES_PER_UNIT[unit];
  }
  return Number.isFinite(meters) && meters > 0 ? meters : null;
}

const conversionFormat = new Intl.NumberFormat("en-US", {
  useGrouping: false,
  maximumSignificantDigits: 16,
});

export function dimensionInUnit(meters, unit) {
  return conversionFormat.format(meters / METRES_PER_UNIT[unit]);
}

export function defaultUnit(system, field) {
  return DIMENSION_UNITS[system][field === "length" ? 0 : DIMENSION_UNITS[system].length - 1];
}

export function calculateSteelWeight(shape, dimensions, quantityText) {
  const fields = STEEL_SHAPES[shape].fields;
  const errors = {};
  for (const field of fields) {
    const value = dimensions[field];
    if (!Number.isFinite(value) || value <= 0) {
      errors[field] = "Enter a valid measurement greater than zero.";
    }
  }
  const quantity = Number(quantityText);
  if (!/^\d+$/.test(quantityText.trim()) || !Number.isSafeInteger(quantity) || quantity < 1) {
    errors.quantity = "Enter a positive whole number.";
  }
  if (Object.keys(errors).length) return { errors };

  const { length, width, height, diameter, thickness: t } = dimensions;
  if (shape === "pipe" && t >= diameter / 2) {
    return { errors: { thickness: "Wall thickness must be less than half the outside diameter." } };
  }
  if ((shape === "hss_square" || shape === "hss_rect") && t >= Math.min(width, height ?? width) / 2) {
    return { errors: { thickness: "Wall thickness must be less than half the smallest outside dimension." } };
  }
  if (shape === "angle" && t >= Math.min(width, height)) {
    return { errors: { thickness: "Thickness must be less than both leg dimensions." } };
  }

  // Factor the hollow-section area difference to retain precision for thin walls.
  const areas = {
    plate: () => width * t,
    flat: () => width * t,
    round: () => Math.PI * (diameter / 2) ** 2,
    pipe: () => Math.PI * t * (diameter - t),
    hss_square: () => 4 * t * (width - t),
    hss_rect: () => 2 * t * (width - t) + 2 * t * (height - t),
    angle: () => t * width + t * (height - t),
  };
  const pieceKg = areas[shape]() * length * STEEL_DENSITY_KG_M3;
  const totalKg = pieceKg * quantity;
  if (!Number.isFinite(totalKg / KG_PER_POUND) || pieceKg <= 0) {
    return { errors: { calculation: "The measurements or quantity are outside the calculation range." } };
  }
  return { errors, quantity, pieceKg, totalKg };
}

export function weightUnits(kilograms, system) {
  return system === "imperial"
    ? [[kilograms / KG_PER_POUND, "lb"], [kilograms / (KG_PER_POUND * 2000), "US short tons"]]
    : [[kilograms, "kg"], [kilograms / 1000, "metric tonnes"]];
}
