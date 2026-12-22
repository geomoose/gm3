/*
 * The MIT License (MIT)
 *
 * Copyright (c) 2026 Dan "Ducky" Little
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

/*
 * The print image must be invalidated when the map-sources handed to the
 * print map change, even if size, center and resolution do not.
 */
import React from "react";
import { render, act } from "@testing-library/react";

let mapProps;
jest.mock("gm3/components/map", () => ({
  __esModule: true,
  default: (props) => {
    mapProps = props;
    return null;
  },
}));

import PrintImage from "gm3/components/print/printImage";
import { Provider } from "react-redux";
import { createStore } from "redux";

describe("PrintImage invalidation", () => {
  test("clears the image when mapSources changes, until rendering completes", () => {
    const printed = [];
    const store = createStore((state) => state, {
      map: { center: [0, 0], resolution: 1 },
    });
    store.dispatch = (action) => {
      if (action.type && action.type.includes("print")) {
        printed.push(action.payload);
      }
      return action;
    };
    const ui = (mapSources) => (
      <Provider store={store}>
        <PrintImage store={store} mapSources={mapSources} />
      </Provider>
    );
    const { rerender } = render(ui({ a: 1 }));
    const before = printed.length;
    rerender(ui({ a: 2 }));
    expect(printed.length).toBeGreaterThan(before);
    expect(printed[printed.length - 1]).toBe("");
    expect(mapProps.mapSources).toEqual({ a: 2 });
    act(() => {});
  });
});
