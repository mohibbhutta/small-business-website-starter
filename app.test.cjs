'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {makeInquiryDraft, matchesCategory, normalizeTheme} = require('./app.js');
const good = {name:' Alex ',email:'alex@example.com',service:'Website design',message:'A simple new website.'};
test('format inquiry draft, trims input and preserves details', () => {
  assert.equal(makeInquiryDraft(good), 'Project inquiry\n\nName: Alex\nEmail: alex@example.com\nService: Website design\n\nProject details:\nA simple new website.');
});
test('reject empty and whitespace-only fields', () => {
  assert.throws(() => makeInquiryDraft({...good,message:' '}), /every field/);
});
test('reject malformed email', () => {
  assert.throws(() => makeInquiryDraft({...good,email:'not-an-email'}), /valid email/);
});
test('reject unexpected service', () => {
  assert.throws(() => makeInquiryDraft({...good,service:'Something else'}), /listed service/);
});
test('reject over-length message', () => {
  assert.throws(() => makeInquiryDraft({...good,message:'x'.repeat(1201)}), /length limit/);
});
test('category filtering', () => {
  assert.equal(matchesCategory('brand','all'),true);
  assert.equal(matchesCategory('brand','web'),false);
  assert.equal(matchesCategory('brand','brand'),true);
});
test('normalized theme choices', () => {
  assert.equal(normalizeTheme('dark'),'dark');
  assert.equal(normalizeTheme('light'),'light');
  assert.equal(normalizeTheme('system'),'system');
  assert.equal(normalizeTheme('invalid'),'system');
});
