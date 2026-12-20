"use client";
import { useState } from "react";
import rates from "./rates.json";
type Space = keyof typeof rates;
type Count = keyof typeof rates.open;
type City = keyof (typeof rates.open)["2"];
const cities = Object.keys(rates.open["2"]) as City[];
const chartMaximum = 11520000;
function Choices<T extends string>({
  title,
  options,
  value,
  change,
}: {
  title: string;
  options: readonly T[];
  value: T;
  change: (x: T) => void;
}) {
  return (
    <fieldset>
      <legend>{title}</legend>
      <div>
        {options.map((x) => (
          <button
            type="button"
            key={x}
            aria-pressed={value === x}
            onClick={() => change(x)}
          >
            {x}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div className="metric">
      <em>{label}</em>
      <h3>₹{value.toLocaleString("en-US")}</h3>
      <div className="chart" aria-hidden="true">
        <i
          data-motion="estimate-bar"
          style={{ height: Math.min((value / chartMaximum) * 100, 100) + "%" }}
        />
      </div>
    </div>
  );
}
export function Calculator() {
  const [space, setSpace] = useState<Space>("open"),
    [count, setCount] = useState<Count>("2"),
    [city, setCity] = useState<City>("bangalore");
  const { investment, earnings, roi } = rates[space][count][city];
  return (
    <div className="estimate">
      <div>
        <div className="choices">
          <Choices<Space>
            title="Space Type"
            options={["open", "close"]}
            value={space}
            change={setSpace}
          />
          <Choices<Count>
            title="QIS Count"
            options={["2", "4", "6", "8"]}
            value={count}
            change={setCount}
          />
        </div>
        <label>
          Choose Your City
          <select
            value={city}
            onChange={(e) => setCity(e.target.value as City)}
          >
            {cities.map((x) => (
              <option key={x} value={x}>
                {x[0].toUpperCase() + x.slice(1)}
              </option>
            ))}
          </select>
        </label>
        <div className="roi">
          <em>ROI</em>
          <output>{roi}%</output>
        </div>
      </div>
      <div className="metrics" aria-live="polite">
        <Bar label="Investment" value={investment} />
        <Bar label="5 Years of Earnings" value={earnings} />
      </div>
    </div>
  );
}
