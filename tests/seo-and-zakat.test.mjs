import assert from "node:assert/strict";
import test from "node:test";
import { PUBLIC_PAGES, PRIVATE_ROUTES, SITE_URL, publicMetadata, plainExcerpt, socialImage, documentSlug, validLastModified } from "../lib/public-seo.ts";
import { BAZNAS_2026_MONTHLY_NISAB, calculateEstimate } from "../lib/zakat-estimate.ts";

test("public index excludes private routes and dead aliases", () => {
  for (const path of ["/news","/zakat",...PRIVATE_ROUTES]) assert.equal(PUBLIC_PAGES.includes(path),false);
  assert.ok(PUBLIC_PAGES.includes("/blog") && PUBLIC_PAGES.includes("/kalkulator"));
});
test("distinct canonical and matching public OG, filtered list noindex", () => {
  const m = publicMetadata("/program","Program","Deskripsi",{noindex:true});
  assert.equal(m.alternates.canonical,SITE_URL+"/program");
  assert.equal(m.openGraph.url,SITE_URL+"/program");
  assert.equal(m.robots.index,false);
});
test("social image exact Sanity host and opaque JPEG fallback", () => {
  assert.equal(new URL(socialImage("https://cdn.sanity.io/images/project/dataset/fake.png")).searchParams.get("fm"),"jpg");
  assert.equal(socialImage("https://cdn.sanity.io.evil.test/images/x"),SITE_URL+"/images/og-home.jpg");
});
test("validate slugs, dates and snippets", () => {
  assert.equal(documentSlug("../bad"),null);
  assert.equal(documentSlug("sedekah-subuh"),"sedekah-subuh");
  assert.equal(plainExcerpt([{_type:"block",children:[{text:"Kabar "} , {text:"baru"}]}]),"Kabar baru");
  assert.equal(validLastModified("not-date"),undefined);
  assert.equal(validLastModified("2999-01-01"),undefined);
});
test("monthly estimate uses verified 2026 threshold only when explicitly selected", () => {
  assert.equal(calculateEstimate({type:"penghasilan",amount:10_000_000,haul:false}),null);
  assert.equal(calculateEstimate({type:"penghasilan",amount:10_000_000,monthlyNisab:BAZNAS_2026_MONTHLY_NISAB,haul:false}).estimate,250000);
  assert.equal(calculateEstimate({type:"penghasilan",amount:7_000_000,monthlyNisab:BAZNAS_2026_MONTHLY_NISAB,haul:false}).estimate,0);
});
test("gold and maal require haul and current user input", () => {
  assert.equal(calculateEstimate({type:"emas",amount:90,goldPrice:2_000_000,haul:false}),null);
  assert.equal(calculateEstimate({type:"emas",amount:90,goldPrice:2_000_000,haul:true}).estimate,4_500_000);
  assert.equal(calculateEstimate({type:"maal",amount:150_000_000,goldPrice:2_000_000,haul:true}).estimate,0);
});
