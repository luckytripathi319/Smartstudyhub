import { jsPDF } from 'jspdf';
import { ChapterData, GeneratedQuestionPaper } from '../types/study';

/**
 * Normalizes special Unicode math/Indian symbols to clean ASCII-compatible equivalents
 * for jsPDF standard fonts (Helvetica/Times) so no characters are garbled in exported PDFs.
 */
export function sanitizeForPdf(text: string): string {
  return text
    .replace(/₹/g, 'Rs. ')
    .replace(/×/g, ' x ')
    .replace(/÷/g, ' / ')
    .replace(/±/g, '+/-')
    .replace(/≈/g, '~=')
    .replace(/≠/g, '!=')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/→/g, '->')
    .replace(/←/g, '<-')
    .replace(/↔/g, '<->')
    .replace(/⇌/g, '<=>')
    .replace(/↓/g, '(precipitate)')
    .replace(/↑/g, '(gas)')
    .replace(/√/g, 'sqrt')
    .replace(/∛/g, 'cbrt')
    .replace(/∞/g, 'infinity')
    .replace(/π/g, 'pi')
    .replace(/θ/g, 'theta')
    .replace(/α/g, 'alpha')
    .replace(/β/g, 'beta')
    .replace(/γ/g, 'gamma')
    .replace(/Δ/g, 'Delta ')
    .replace(/λ/g, 'lambda')
    .replace(/μ/g, 'mu')
    .replace(/σ/g, 'sigma')
    .replace(/Φ/g, 'Phi')
    .replace(/ω/g, 'omega')
    .replace(/Ω/g, 'Ohm')
    .replace(/ε₀/g, 'epsilon_0')
    .replace(/μ₀/g, 'mu_0')
    .replace(/∮/g, 'integral ')
    .replace(/∫/g, 'integral ')
    .replace(/∈/g, ' in ')
    .replace(/⌈/g, 'ceil(')
    .replace(/⌉/g, ')')
    .replace(/⁰/g, '^0')
    .replace(/¹/g, '^1')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/⁴/g, '^4')
    .replace(/⁵/g, '^5')
    .replace(/⁶/g, '^6')
    .replace(/⁷/g, '^7')
    .replace(/⁸/g, '^8')
    .replace(/⁹/g, '^9')
    .replace(/⁺/g, '^+')
    .replace(/⁻/g, '^-')
    .replace(/ⁿ/g, '^n')
    .replace(/ᵐ/g, '^m')
    .replace(/₀/g, '_0')
    .replace(/₁/g, '_1')
    .replace(/₂/g, '_2')
    .replace(/₃/g, '_3')
    .replace(/₄/g, '_4')
    .replace(/₅/g, '_5')
    .replace(/₆/g, '_6')
    .replace(/₇/g, '_7')
    .replace(/₈/g, '_8')
    .replace(/₉/g, '_9')
    .replace(/ₙ/g, '_n')
    .replace(/ₘ/g, '_m')
    .replace(/¼/g, '1/4')
    .replace(/½/g, '1/2')
    .replace(/¾/g, '3/4')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–]/g, '-')
    .replace(/·/g, ' * ')
    .replace(/✓/g, '[OK]')
    .replace(/✗/g, '[X]')
    // Strip non-Latin characters if any so standard PDF fonts remain clean
    .replace(/[^\x20-\x7E\n\r\t°]/g, '');
}

export function exportChapterNotesToPdf(
  chapter: ChapterData,
  subjectName: string
): string {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;
  const maxLineWidth = pageWidth - marginX * 2;
  let cursorY = 18;

  const ensureSpace = (neededMm: number) => {
    if (cursorY + neededMm > pageHeight - 18) {
      doc.addPage();
      cursorY = 18;
    }
  };

  const writeHeading = (text: string, size = 13, color: [number, number, number] = [15, 118, 110]) => {
    ensureSpace(12);
    cursorY += 3;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
    const clean = sanitizeForPdf(text);
    const lines = doc.splitTextToSize(clean, maxLineWidth);
    doc.text(lines, marginX, cursorY);
    cursorY += lines.length * (size * 0.45) + 2;
  };

  const writeParagraph = (
    text: string,
    size = 10,
    bold = false,
    indent = 0,
    color: [number, number, number] = [30, 41, 59]
  ) => {
    const clean = sanitizeForPdf(text);
    if (!clean.trim()) return;
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(clean, maxLineWidth - indent);
    const lineHeight = size * 0.46;
    for (const line of lines) {
      ensureSpace(lineHeight + 2);
      doc.text(line, marginX + indent, cursorY);
      cursorY += lineHeight;
    }
    cursorY += 1.5;
  };

  // Header Banner
  doc.setFillColor(15, 118, 110);
  doc.rect(0, 0, pageWidth, 12, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text(
    sanitizeForPdf(
      `SmartStudy Hub | Class ${chapter.classNum} ${subjectName} | ${chapter.bookTitle}`
    ),
    marginX,
    7.8
  );

  cursorY = 20;

  // Chapter Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(
    sanitizeForPdf(`Chapter ${chapter.chapterNumber}: ${chapter.title}`),
    maxLineWidth
  );
  doc.text(titleLines, marginX, cursorY);
  cursorY += titleLines.length * 7.5 + 2;

  writeParagraph(
    `Academic Edition: ${chapter.edition} | Content Status: ${chapter.status}`,
    9,
    false,
    0,
    [100, 116, 139]
  );

  doc.setDrawColor(203, 213, 225);
  doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
  cursorY += 5;

  // 1. Chapter Introduction
  writeHeading('1. Chapter Introduction & Overview', 12);
  writeParagraph(chapter.overview, 10);

  // 2. Learning Objectives
  if (chapter.learningObjectives.length > 0) {
    writeHeading('2. Learning Objectives', 12);
    chapter.learningObjectives.forEach((obj, i) => {
      writeParagraph(`${i + 1}. ${obj}`, 10, false, 3);
    });
  }

  // 3. Topic-Wise Detailed Explanations
  writeHeading('3. Comprehensive Topic-Wise Notes', 13);
  chapter.topics.forEach((topic) => {
    writeHeading(topic.title, 11.5, [15, 23, 42]);
    topic.explanation.forEach((para) => {
      writeParagraph(para, 10);
    });
    if (topic.keyPoints.length > 0) {
      writeParagraph('Key Concept Takeaways:', 9.5, true, 2, [15, 118, 110]);
      topic.keyPoints.forEach((kp) => {
        writeParagraph(`* ${kp}`, 9.5, false, 5);
      });
    }
    if (topic.examples && topic.examples.length > 0) {
      writeParagraph('Solved Step-by-Step Examples:', 9.5, true, 2, [15, 23, 42]);
      topic.examples.forEach((ex) => {
        writeParagraph(
          `Example (${ex.difficulty}): ${ex.question}`,
          9.5,
          true,
          4
        );
        ex.steps.forEach((step, sIdx) => {
          writeParagraph(`Step ${sIdx + 1}: ${step}`, 9.5, false, 7);
        });
        writeParagraph(`Final Answer: ${ex.finalAnswer}`, 9.5, true, 7, [5, 150, 105]);
      });
    }
  });

  // 4. Important Definitions & Key Terms
  if (chapter.definitions.length > 0) {
    writeHeading('4. Important Definitions & Key Terminology', 12);
    chapter.definitions.forEach((def) => {
      writeParagraph(`${def.term}: ${def.meaning}`, 9.5, false, 2);
    });
  }

  // 5. Important Facts & Concepts
  if (chapter.importantFacts && chapter.importantFacts.length > 0) {
    writeHeading('5. Important Facts & Core Concepts', 12);
    chapter.importantFacts.forEach((fact, idx) => {
      writeParagraph(`${idx + 1}. ${fact}`, 9.5, false, 2);
    });
  }

  // 6. Formulas, Units & Derivations
  if (chapter.formulas.length > 0) {
    writeHeading('6. Formulas, Units & Mathematical Rules', 12);
    chapter.formulas.forEach((f) => {
      writeParagraph(`${f.name}: ${f.expression}`, 10, true, 2);
      writeParagraph(`Where: ${f.symbols}${f.usageNote ? ` (${f.usageNote})` : ''}`, 9, false, 5, [71, 85, 105]);
    });
  }

  // 7. Diagrams Explained in Words
  if (chapter.diagramsExplained && chapter.diagramsExplained.length > 0) {
    writeHeading('7. Diagrams & Visual Models Explained in Words', 12);
    chapter.diagramsExplained.forEach((diag) => {
      writeParagraph(diag.title, 10, true, 2);
      writeParagraph(diag.description, 9.5, false, 4);
      if (diag.keyLabels && diag.keyLabels.length > 0) {
        writeParagraph(`Key Labels to Mark in Exam: ${diag.keyLabels.join(', ')}`, 9, true, 4, [15, 118, 110]);
      }
    });
  }

  // 8. Comparison Tables & Distinctions
  if (chapter.tables && chapter.tables.length > 0) {
    writeHeading('8. Comparison Tables & Structured Summaries', 12);
    chapter.tables.forEach((tbl) => {
      writeParagraph(tbl.title, 10, true, 2);
      writeParagraph(tbl.headers.join('  |  '), 9, true, 4, [15, 118, 110]);
      tbl.rows.forEach((row) => {
        writeParagraph(row.join('  |  '), 9, false, 4);
      });
    });
  }

  if (chapter.distinctions && chapter.distinctions.length > 0) {
    writeHeading('9. Key Distinctions & Relationships', 12);
    chapter.distinctions.forEach((dist) => {
      writeParagraph(dist.title, 10, true, 2);
      dist.items.forEach((it) => {
        writeParagraph(`- ${it}`, 9.5, false, 5);
      });
    });
  }

  // 9. Common Misconceptions
  if (chapter.commonMistakes.length > 0) {
    writeHeading('10. Common Misconceptions & Exam Pitfalls to Avoid', 12, [180, 83, 9]);
    chapter.commonMistakes.forEach((cm) => {
      writeParagraph(`* ${cm}`, 9.5, false, 3);
    });
  }

  // 10. Chapter Summary & Quick Revision Points
  writeHeading('11. Chapter Summary & Quick Revision Points', 12);
  writeParagraph(chapter.summary, 10);
  if (chapter.quickRevision.length > 0) {
    chapter.quickRevision.forEach((qr) => {
      writeParagraph(`[Revision] ${qr}`, 9.5, false, 3);
    });
  }

  // 11. Practice Questions & Verified Answers
  if (chapter.practiceQuestions.length > 0) {
    writeHeading('12. Important Exam Questions & Detailed Answers', 12);
    chapter.practiceQuestions.forEach((pq, idx) => {
      writeParagraph(`Q${idx + 1}. ${pq.question}`, 10, true, 2);
      writeParagraph(`Answer: ${pq.answer}`, 9.5, true, 5, [15, 118, 110]);
      writeParagraph(`Explanation: ${pq.explanation}`, 9.5, false, 5);
    });
  }

  // Add page numbers on all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `SmartStudy Hub - Class ${chapter.classNum} ${sanitizeForPdf(subjectName)} - Ch ${chapter.chapterNumber} | Page ${p} of ${totalPages}`,
      marginX,
      pageHeight - 8
    );
  }

  const safeFileName = `SmartStudyHub_Class${chapter.classNum}_${subjectName.replace(/[^a-zA-Z0-9]/g, '')}_Ch${chapter.chapterNumber}_${chapter.title
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .slice(0, 35)}.pdf`;

  doc.save(safeFileName);
  return safeFileName;
}

export function exportQuestionPaperToPdf(
  paper: GeneratedQuestionPaper,
  includeAnswerKeyInExport: boolean = paper.includeAnswerKey
): string {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;
  const maxLineWidth = pageWidth - marginX * 2;
  let cursorY = 18;

  const ensureSpace = (neededMm: number) => {
    if (cursorY + neededMm > pageHeight - 18) {
      doc.addPage();
      cursorY = 18;
    }
  };

  // Top Header Banner
  doc.setFillColor(79, 70, 229);
  doc.rect(0, 0, pageWidth, 12, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text(
    sanitizeForPdf(
      `SmartStudy Hub | Class ${paper.classNum} ${paper.subjectName} | Practice Question Paper`
    ),
    marginX,
    7.8
  );

  cursorY = 20;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(sanitizeForPdf(paper.title), maxLineWidth);
  doc.text(titleLines, marginX, cursorY);
  cursorY += titleLines.length * 6.5 + 2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    sanitizeForPdf(
      `Time Allowed: ${paper.durationMinutes} Minutes  |  Maximum Marks: ${paper.totalMarks}  |  Difficulty: ${paper.difficulty}`
    ),
    marginX,
    cursorY
  );
  cursorY += 5;

  const chLine = doc.splitTextToSize(
    sanitizeForPdf(`Chapters Covered: ${paper.chapterTitles.join(', ')}`),
    maxLineWidth
  );
  doc.text(chLine, marginX, cursorY);
  cursorY += chLine.length * 4.5 + 2;

  doc.setDrawColor(203, 213, 225);
  doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
  cursorY += 5;

  for (const sec of paper.sections) {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(79, 70, 229);
    doc.text(
      sanitizeForPdf(`${sec.title} (${sec.totalSectionMarks} Marks)`),
      marginX,
      cursorY
    );
    cursorY += 5;

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    const instLines = doc.splitTextToSize(sanitizeForPdf(sec.instructions), maxLineWidth);
    doc.text(instLines, marginX, cursorY);
    cursorY += instLines.length * 4.2 + 3;

    for (const q of sec.questions) {
      ensureSpace(14);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      const qHeader = `Q${q.questionNumber}. ${q.prompt}  [${q.marks} Mark${q.marks > 1 ? 's' : ''}]`;
      const qLines = doc.splitTextToSize(sanitizeForPdf(qHeader), maxLineWidth);
      doc.text(qLines, marginX, cursorY);
      cursorY += qLines.length * 4.6 + 1.5;

      if (q.options && q.options.length > 0 && q.type === 'mcq') {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(51, 65, 85);
        q.options.forEach((opt, oIdx) => {
          ensureSpace(6);
          const optLine = doc.splitTextToSize(
            sanitizeForPdf(`   (${String.fromCharCode(65 + oIdx)}) ${opt}`),
            maxLineWidth - 6
          );
          doc.text(optLine, marginX + 4, cursorY);
          cursorY += optLine.length * 4.4;
        });
        cursorY += 1.5;
      } else {
        cursorY += 2;
      }
    }
    cursorY += 3;
  }

  if (includeAnswerKeyInExport) {
    doc.addPage();
    cursorY = 18;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(15, 118, 110);
    doc.text('Answer Key & Marking Scheme', marginX, cursorY);
    cursorY += 7;

    for (const q of paper.questions) {
      ensureSpace(14);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      const ansLines = doc.splitTextToSize(
        sanitizeForPdf(`Q${q.questionNumber} (${q.marks}m): ${q.expectedAnswer}`),
        maxLineWidth
      );
      doc.text(ansLines, marginX, cursorY);
      cursorY += ansLines.length * 4.4 + 1;

      if (paper.includeExplanations && q.explanation) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(71, 85, 105);
        const expLines = doc.splitTextToSize(
          sanitizeForPdf(`Explanation: ${q.explanation}`),
          maxLineWidth - 4
        );
        doc.text(expLines, marginX + 3, cursorY);
        cursorY += expLines.length * 4.2 + 2;
      }
    }
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      sanitizeForPdf(
        `SmartStudy Hub - Class ${paper.classNum} ${paper.subjectName} (${paper.totalMarks} Marks) | Page ${p} of ${totalPages}`
      ),
      marginX,
      pageHeight - 8
    );
  }

  const safeFileName = `SmartStudyHub_Class${paper.classNum}_${paper.subjectName.replace(/[^a-zA-Z0-9]/g, '')}_Paper_${paper.totalMarks}M.pdf`;
  doc.save(safeFileName);
  return safeFileName;
}

