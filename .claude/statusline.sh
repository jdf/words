#!/usr/bin/env bash
# Status line for Claude Code: the project's pinned links plus the live
# jj change and the active model, always visible under the input box.
# Configured by .claude/settings.json (statusLine).
model=$(jq -r '.model.display_name // empty' 2>/dev/null)
change=$(jj log --no-graph -r @ -T 'change_id.short(8)' 2>/dev/null)
printf 'words%s · github.com/jdf/words · mrfeinberg.com/words%s' \
  "${change:+ @ $change}" "${model:+ · $model}"
