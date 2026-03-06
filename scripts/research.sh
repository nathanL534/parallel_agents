#!/usr/bin/env bash
# research.sh — Orchestrate the multi-perspective research team via parallel Codex sub-processes
#
# Usage:
#   ./scripts/research.sh "<research question>" "<topic-slug>"
#
# Example:
#   ./scripts/research.sh "What are the tradeoffs of event sourcing?" "event-sourcing"
#
# Each researcher runs as a parallel background Codex instance.
# Results land in research/<perspective>/<slug>.md
# Final synthesis lands in research/synthesis/<slug>-synthesis.md

set -euo pipefail

QUESTION="${1:-}"
SLUG="${2:-}"

# ── Validation ────────────────────────────────────────────────────────────────

if [[ -z "$QUESTION" || -z "$SLUG" ]]; then
  echo "Usage: ./scripts/research.sh \"<question>\" \"<topic-slug>\""
  echo ""
  echo "Example:"
  echo "  ./scripts/research.sh \"What are the tradeoffs of microservices?\" \"microservices\""
  exit 1
fi

if ! command -v codex &>/dev/null; then
  echo "Error: codex not found in PATH."
  echo "Install it with: npm install -g @openai/codex"
  exit 1
fi

# ── Directories ───────────────────────────────────────────────────────────────

mkdir -p research/empirical research/theoretical research/contrarian research/falsification research/synthesis

EMPIRICAL_OUT="research/empirical/${SLUG}.md"
THEORETICAL_OUT="research/theoretical/${SLUG}.md"
CONTRARIAN_OUT="research/contrarian/${SLUG}.md"
FALSIFICATION_OUT="research/falsification/${SLUG}.md"
SYNTHESIS_OUT="research/synthesis/${SLUG}-synthesis.md"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Research Team Activated"
echo "  Question: $QUESTION"
echo "  Slug:     $SLUG"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Spawning researchers in parallel..."
echo "  → empiricalist  → $EMPIRICAL_OUT"
echo "  → theorist      → $THEORETICAL_OUT"
echo "  → contrarian    → $CONTRARIAN_OUT"
echo "  → falsifier     → $FALSIFICATION_OUT"
echo ""

# ── Spawn All Four Researchers in Parallel ────────────────────────────────────

codex exec --full-auto \
  "Read the file .claude/agents/empiricalist.md to understand your role and personality.
Your task: Research the following question from an empiricalist perspective.
Question: ${QUESTION}
Save your findings to: ${EMPIRICAL_OUT}
Follow the output format defined in your agent file exactly.
Do not print findings — write them to the file." &

EMPIRICALIST_PID=$!

codex exec --full-auto \
  "Read the file .claude/agents/theorist.md to understand your role and personality.
Your task: Research the following question from a theorist perspective.
Question: ${QUESTION}
Save your findings to: ${THEORETICAL_OUT}
Follow the output format defined in your agent file exactly.
Do not print findings — write them to the file." &

THEORIST_PID=$!

codex exec --full-auto \
  "Read the file .claude/agents/contrarian.md to understand your role and personality.
Your task: Research the following question from a contrarian perspective.
Question: ${QUESTION}
Save your findings to: ${CONTRARIAN_OUT}
Follow the output format defined in your agent file exactly.
Do not print findings — write them to the file." &

CONTRARIAN_PID=$!

codex exec --full-auto \
  "Read the file .claude/agents/falsifier.md to understand your role and personality.
Your task: Research the following question from a falsifier perspective.
Question: ${QUESTION}
Save your findings to: ${FALSIFICATION_OUT}
Follow the output format defined in your agent file exactly.
Do not print findings — write them to the file." &

FALSIFIER_PID=$!

# ── Wait for all researchers ──────────────────────────────────────────────────

FAILED=0

wait_with_status() {
  local pid=$1
  local name=$2
  if wait "$pid"; then
    echo "  ✓ ${name} complete"
  else
    echo "  ✗ ${name} failed (exit $?)"
    FAILED=$((FAILED + 1))
  fi
}

echo "Waiting for researchers..."
wait_with_status $EMPIRICALIST_PID "empiricalist"
wait_with_status $THEORIST_PID     "theorist"
wait_with_status $CONTRARIAN_PID   "contrarian"
wait_with_status $FALSIFIER_PID    "falsifier"
echo ""

if [[ $FAILED -gt 0 ]]; then
  echo "Warning: $FAILED researcher(s) failed. Synthesis may be incomplete."
  echo "Check the output files above and re-run failed researchers manually."
  echo ""
fi

# ── Check which output files exist ────────────────────────────────────────────

AVAILABLE_FILES=""
[[ -f "$EMPIRICAL_OUT" ]]     && AVAILABLE_FILES="$AVAILABLE_FILES\n- $EMPIRICAL_OUT"
[[ -f "$THEORETICAL_OUT" ]]   && AVAILABLE_FILES="$AVAILABLE_FILES\n- $THEORETICAL_OUT"
[[ -f "$CONTRARIAN_OUT" ]]    && AVAILABLE_FILES="$AVAILABLE_FILES\n- $CONTRARIAN_OUT"
[[ -f "$FALSIFICATION_OUT" ]] && AVAILABLE_FILES="$AVAILABLE_FILES\n- $FALSIFICATION_OUT"

if [[ -z "$AVAILABLE_FILES" ]]; then
  echo "Error: No researcher output files found. Cannot synthesize."
  exit 1
fi

# ── Synthesis ─────────────────────────────────────────────────────────────────

echo "Spawning master-researcher for synthesis..."

codex exec --full-auto \
  "Read the file .claude/agents/master-researcher.md for your synthesis instructions.
All researchers have completed their work for the question: ${QUESTION}
The following output files are available:
$(echo -e "$AVAILABLE_FILES")
Synthesize their findings into a final brief.
Save the synthesis to: ${SYNTHESIS_OUT}
Follow the synthesis format in master-researcher.md exactly.
Do not print the synthesis — write it to the file."

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Research Complete"
echo "  Synthesis: ${SYNTHESIS_OUT}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
