# Changesets

Every change to a published package (`@atom63/resume`, `@atom63/create-resume`) carries a
changeset: run `pnpm changeset`, pick the packages and the bump, and describe the change for the
changelog. Merging to `main` opens or updates the "Version Packages" pull request; merging that
pull request publishes to npm.
