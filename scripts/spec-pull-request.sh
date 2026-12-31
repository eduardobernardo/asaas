#!/usr/bin/env bash
# Opens or updates the single spec sync pull request. Used by the spec-sync
# workflow after spec:sync and types:generate have run.
#
# Usage: spec-pull-request.sh <report.md>
# Needs GH_TOKEN and BASE_BRANCH in the environment, and git already
# authenticated. Documentation content is only ever handled as files.
set -euo pipefail

report=$1
spec=spec/asaas-openapi.json
types=src/types/generated/asaas-openapi.ts
branch=bot/spec-sync
title='chore(spec): sync Asaas API spec'

if [[ -z $(git status --porcelain -- "$spec" "$types") ]]; then
  echo 'Spec unchanged; nothing to do.'
  exit 0
fi

pr=$(gh pr list --head "$branch" --base "$BASE_BRANCH" --state open \
  --json number,isCrossRepository \
  --jq 'map(select(.isCrossRepository | not)) | .[0].number // empty')

# With the same spec already proposed, leave the branch (and any commit added
# to it by hand) alone and only refresh the report.
is_published=false
if [[ -n $pr ]]; then
  git fetch --quiet --depth=1 origin "refs/heads/$branch"
  if git diff --quiet FETCH_HEAD -- "$spec" "$types"; then
    is_published=true
  fi
fi

if [[ $is_published == false ]]; then
  git switch --quiet --force-create "$branch"
  git add -- "$spec" "$types"
  git commit --quiet -m "$title"
  git push --force origin "HEAD:refs/heads/$branch"
fi

if [[ -n $pr ]]; then
  gh pr edit "$pr" --body-file "$report"
else
  gh pr create --head "$branch" --base "$BASE_BRANCH" \
    --title "$title" --body-file "$report"
fi
