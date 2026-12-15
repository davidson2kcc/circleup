# Team branches and GitHub protection

- Create one `feature/<task>` or `chore/<task>` branch per task from `develop`. Push the task branch to GitHub and sync with `develop` at the start of each work session and before opening the PR.
- Open feature PRs into `develop` and ask both teammates to review. A teammate merges each PR after at least one approval. Open release PRs from `develop` into `main`.
- A repository administrator creates `develop` from the agreed integration commit and enables active GitHub branch rulesets for both `main` and `develop`. Require changes via pull request and one approving review. Block force pushes and branch deletion and leave the bypass list empty. Keep the person who opened the PR from merging it as a team review rule.
- After the first successful foundation workflow run, use the `Verify foundation` check as the required status check for both branches. Check that both branch patterns have active rules and that a PR cannot merge without an approval.

The current remote has `main` and the initial scaffold branch. An administrator should land that scaffold through a reviewed PR if needed, then create and protect `develop` before the team starts branching from it. [GitHub protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
