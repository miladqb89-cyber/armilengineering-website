import { useRef, useState } from "react";
import {
  calculateSteelWeight, defaultUnit, DIMENSION_UNITS, dimensionInUnit, FIELD_LABELS,
  parseDimension, STEEL_SHAPES, weightUnits,
} from "./steelWeightMath.mjs";
import "./SteelWeightCalculator.css";

const weightFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 });
const tinyWeightFormat = new Intl.NumberFormat("en-US", {
  notation: "scientific", maximumSignificantDigits: 3,
});

function formatWeight(kilograms, system) {
  return weightUnits(kilograms, system).map(([amount, label]) => {
    const format = amount > 0 && amount < 0.0001 ? tinyWeightFormat : weightFormat;
    return format.format(amount) + " " + label;
  }).join(" · ");
}

function convertField(field, unit) {
  return {
    unit,
    meters: field?.meters ?? null,
    text: field?.meters == null ? "" : dimensionInUnit(field.meters, unit),
  };
}

export default function SteelWeightCalculator() {
  const [shape, setShape] = useState("plate");
  const [system, setSystem] = useState("imperial");
  const [fields, setFields] = useState({});
  const [quantity, setQuantity] = useState("1");
  const [submitted, setSubmitted] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const formRef = useRef(null);
  const shapeFields = STEEL_SHAPES[shape].fields;
  const evaluation = submitted ? evaluate() : null;
  const errors = evaluation?.errors ?? {};
  const example = system === "imperial" ? 'Examples: 12.75, 3/8, 1 1/2, or 10\' 6".'
    : "Examples: 25.4, 1000, 1/2, or 1 1/2.";

  function evaluate() {
    return calculateSteelWeight(
      shape,
      Object.fromEntries(shapeFields.map(key => [key, fields[key]?.meters])),
      quantity,
    );
  }

  function changeSystem(nextSystem) {
    const cleared = Object.values(fields).some(field => field.text && field.meters == null);
    setFields(Object.fromEntries(Object.entries(fields).map(([key, field]) => [
      key, convertField(field, defaultUnit(nextSystem, key)),
    ])));
    setSystem(nextSystem);
    setAnnouncement(cleared ? "Valid dimensions were converted. Invalid entries were cleared."
      : "Entered dimensions were converted to the new units.");
  }

  function changeUnit(key, nextUnit) {
    const field = fields[key];
    setFields(previous => ({ ...previous, [key]: convertField(field, nextUnit) }));
    setAnnouncement(field?.text && field.meters == null
      ? FIELD_LABELS[key] + " was invalid and was cleared."
      : FIELD_LABELS[key] + " now uses " + nextUnit + ".");
  }

  function calculate(event) {
    event.preventDefault();
    setSubmitted(true);
    const firstError = Object.keys(evaluate().errors)[0];
    if (firstError) formRef.current.elements.namedItem(firstError)?.focus();
  }

  return (
    <section className="page-section steel-weight-calculator">
      <div className="container page-stack">
        <div className="scroll-card">
          <div className="mini-pill">Free Tool</div>
          <h1>Steel Weight Calculator</h1>
          <p>Estimate the weight of a steel piece or a group of identical pieces.</p>
          <form className="form-grid steel-weight-form" ref={formRef} onSubmit={calculate} noValidate>
            <div className="steel-weight-setting">
              <label htmlFor="steel-weight-system">Measurement system</label>
              <select id="steel-weight-system" value={system} onChange={event => changeSystem(event.target.value)}>
                <option value="imperial">Imperial (US)</option>
                <option value="metric">Metric (SI)</option>
              </select>
            </div>
            <p className="steel-weight-hint">Changing units converts valid dimensions and clears invalid entries.</p>
            <span className="steel-weight-sr-only" role="status">{announcement}</span>
            <div className="steel-weight-setting">
              <label htmlFor="steel-weight-shape">Shape</label>
              <select id="steel-weight-shape" value={shape} onChange={event => {
                setShape(event.target.value);
                setSubmitted(false);
              }}>
                {Object.entries(STEEL_SHAPES).map(([key, option]) =>
                  <option key={key} value={key}>{option.label}</option>
                )}
              </select>
            </div>
            <p id="steel-weight-examples" className="steel-weight-hint">{example} {system === "imperial"
              && "Explicit feet and inch marks override the field unit."}</p>
            {shapeFields.map(key => {
              const field = fields[key];
              const unit = field?.unit ?? defaultUnit(system, key);
              const label = key === "diameter" && shape === "pipe" ? "Outside diameter"
                : key === "thickness" && ["pipe", "hss_square", "hss_rect"].includes(shape) ? "Wall thickness"
                : FIELD_LABELS[key];
              const id = "steel-weight-" + key;
              return (
                <div className="steel-weight-setting" key={key}>
                  <label htmlFor={id}>{label}</label>
                  <div className="steel-weight-dimension">
                    <input id={id} name={key} type="text" value={field?.text ?? ""}
                      aria-invalid={Boolean(errors[key])}
                      aria-describedby={"steel-weight-examples" + (errors[key] ? " " + id + "-error" : "")}
                      onChange={event => {
                        const text = event.target.value;
                        setFields(previous => ({ ...previous, [key]: { unit, text, meters: parseDimension(text, unit) } }));
                      }} />
                    <select aria-label={label + " unit"} value={unit} onChange={event => changeUnit(key, event.target.value)}>
                      {DIMENSION_UNITS[system].map(option => <option key={option} value={option}>{option}</option>)}
                    </select>
                  </div>
                  {errors[key] && <p className="steel-weight-error" id={id + "-error"}>{errors[key]}</p>}
                </div>
              );
            })}
            <div className="steel-weight-setting">
              <label htmlFor="steel-weight-quantity">Quantity</label>
              <input id="steel-weight-quantity" name="quantity" type="text" inputMode="numeric" value={quantity}
                onChange={event => setQuantity(event.target.value)} aria-invalid={Boolean(errors.quantity)}
                aria-describedby={errors.quantity ? "steel-weight-quantity-error" : undefined} />
              {errors.quantity && <p className="steel-weight-error" id="steel-weight-quantity-error">{errors.quantity}</p>}
            </div>
            <button className="btn btn-primary" type="submit">Calculate</button>
            <div role="status">
              {evaluation?.pieceKg && (
                <dl className="result-box steel-weight-result">
                  <dt>Weight per piece</dt><dd>{formatWeight(evaluation.pieceKg, system)}</dd>
                  <dt>Quantity</dt><dd>{evaluation.quantity}</dd>
                  <dt>Total weight</dt><dd>{formatWeight(evaluation.totalKg, system)}</dd>
                </dl>
              )}
              {Object.keys(errors).length > 0 && <p className="steel-weight-error">
                {errors.calculation || "Check the highlighted measurements and quantity."}
              </p>}
            </div>
            <p className="steel-weight-hint">
              Theoretical estimate using a steel density of 7,850 kg/m³ (about 490 lb/ft³).
              HSS and angle estimates use sharp corners. For standard structural sections, use published
              section weights where available. This estimate is not a certified engineering value.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
