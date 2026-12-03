import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement, Fragment, isValidElement, type ReactElement } from "react";
import { ALLERGEN_GROUPS, ALLERGENS, CUISINES } from "./allergens.ts";
import { Localized, t, translateOpenStatus } from "./i18n.ts";

test("translateOpenStatus translates every openStatus format in English", () => {
  assert.equal(translateOpenStatus("Otváracie hodiny neuvedené", "en"), "Opening hours not listed");
  assert.equal(translateOpenStatus("Dnes zatvorené", "en"), "Closed today");
  assert.equal(translateOpenStatus("Zatvorené", "en"), "Closed");
  assert.equal(translateOpenStatus("Otvorené do 15:00", "en"), "Open until 15:00");
  assert.equal(translateOpenStatus("Zatvorené · otvára o 11:00", "en"), "Closed · opens at 11:00");
  assert.equal(translateOpenStatus("Otvorené do 15:00", "sk"), "Otvorené do 15:00");
});

test("all allergens, allergen groups, and cuisines translate cleanly to English", () => {
  for (const group of ALLERGEN_GROUPS) {
    assert.notEqual(t(group.name, "en"), group.name, `missing group translation: ${group.name}`);
  }
  for (const allergen of ALLERGENS) {
    assert.notEqual(t(allergen.name, "en"), allergen.name, `missing allergen translation: ${allergen.name}`);
  }
  for (const cuisine of CUISINES) {
    if (cuisine === "Burger") continue;
    assert.notEqual(t(cuisine, "en"), cuisine, `missing cuisine translation: ${cuisine}`);
  }
  assert.equal(t("Späť na prihlásenie", "en"), "Back to sign in");
  assert.equal(t("Overujeme prihlásenie…", "en"), "Checking sign-in…");
  assert.equal(t("pondelok", "en"), "Monday");
});

test("Localized uses Fragment, preserves option values, and respects translate=no", () => {
  const child = createElement("span", null, "Filtre");
  const skResult = Localized({ language: "sk", children: child });
  assert.equal(skResult.type, Fragment);
  assert.equal(skResult.props.children, child);

  const optionWithoutValue = createElement("option", null, "Všetky časti");
  const enOption = Localized({ language: "en", children: optionWithoutValue }).props.children as ReactElement<{ value?: string; children?: string }>;
  assert.equal(isValidElement(enOption), true);
  assert.equal(enOption.props.value, "Všetky časti");
  assert.equal(enOption.props.children, "All districts");

  const protectedNode = createElement("span", { translate: "no" }, "Menu");
  const enProtected = Localized({ language: "en", children: protectedNode }).props.children;
  assert.equal(enProtected, protectedNode);
});
