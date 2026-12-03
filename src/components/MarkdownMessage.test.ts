import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import ReactDOMServer from 'react-dom/server';
import { MarkdownMessage } from './MarkdownMessage';

test('MarkdownMessage renders standard Markdown and LaTeX without raw syntax markers', () => {
  const sample = `## Newton's Second Law
**Definition:** The acceleration depends on mass and force.
- **Formula:** $F = ma$
- $a$ = acceleration (in $\\mathrm{m/s^2}$)
$$v = u + at$$`;

  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(MarkdownMessage, { content: sample, darkMode: true })
  );

  // Must render h2 heading
  assert.ok(html.includes('<h2'), 'Expected <h2> heading tag');
  assert.ok(html.includes("Newton&#x27;s Second Law") || html.includes("Newton's Second Law"), 'Expected title text');

  // Must render strong definition
  assert.ok(html.includes('Definition:</strong>'), 'Expected strong Definition');

  // Must render bullet list
  assert.ok(html.includes('<ul') && html.includes('<li'), 'Expected list elements');
  assert.ok(html.includes('Formula:</strong>'), 'Expected strong Formula');

  // Must render KaTeX elements for formulas
  assert.ok(html.includes('class="katex"'), 'Expected KaTeX rendering class');
  assert.ok(html.includes('annotation encoding="application/x-tex">F = ma</annotation>'), 'Expected F = ma in math annotation');
  assert.ok(html.includes('annotation encoding="application/x-tex">v = u + at</annotation>'), 'Expected v = u + at in math annotation');
  assert.ok(html.includes('annotation encoding="application/x-tex">\\mathrm{m/s^2}</annotation>'), 'Expected m/s^2 unit in math annotation');

  // Must NOT leak raw asterisks or unrendered dollar signs
  assert.ok(!html.includes('**Definition:**'), 'Must not contain raw **Definition:**');
  assert.ok(!html.includes('**Formula:**'), 'Must not contain raw **Formula:**');
  assert.ok(!html.includes('$F = ma$'), 'Must not contain raw $F = ma$');
  assert.ok(!html.includes('$$v = u + at$$'), 'Must not contain raw $$v = u + at$$');
});

test('MarkdownMessage converts \\( ... \\) and \\[ ... \\] to LaTeX math', () => {
  const sample = 'Energy is \\(E = mc^2\\) and gravity is:\n\\[F = \\frac{G m_1 m_2}{r^2}\\]';

  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(MarkdownMessage, { content: sample })
  );

  assert.ok(html.includes('class="katex"'), 'Expected KaTeX rendering for paren/bracket LaTeX');
  assert.ok(html.includes('E = mc^2'), 'Expected E = mc^2 in rendered math');
  assert.ok(!html.includes('\\(E = mc^2\\)'), 'Raw \\( should be converted');
  assert.ok(!html.includes('\\[F ='), 'Raw \\[ should be converted');
});

test('MarkdownMessage handles malformed or streaming math without throwing', () => {
  const streamingPartial = 'The formula starts as $\\frac{a}{ and is not closed yet';

  assert.doesNotThrow(() => {
    const html = ReactDOMServer.renderToStaticMarkup(
      React.createElement(MarkdownMessage, { content: streamingPartial })
    );
    assert.ok(typeof html === 'string', 'Should produce static HTML string');
  });
});

test('MarkdownMessage renders code blocks with dark theme styling and copy button', () => {
  const sample = '```python\ndef solve_quadratic(a, b, c):\n    return (-b + (b**2 - 4*a*c)**0.5) / (2*a)\n```';

  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(MarkdownMessage, { content: sample, darkMode: true })
  );

  assert.ok(html.includes('solve_quadratic'), 'Expected code text in output');
  assert.ok(html.includes('PYTHON') || html.includes('python'), 'Expected language badge');
  assert.ok(html.includes('Copy'), 'Expected Copy button');
});
