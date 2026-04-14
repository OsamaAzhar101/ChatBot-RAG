# Frontend Build Analysis – Root Cause & Solution

## Your Analysis: Correct

> "Spring Boot backend is using the prebuilt frontend build rather than the /frontend changes"

**Confirmed**: There *is* a pre-built frontend in the repo that can cause confusion. Here is the full picture.

---

## Root Cause

### 1. Two Sources of Frontend Content

| Source | Location | Content | Used When? |
|--------|----------|---------|------------|
| **A. Committed pre-build** | `src/main/resources/static/` | Old build (main.efb11a1f.js, no poc-credentials) | Should be excluded by pom |
| **B. Fresh build** | `frontend/build/` | Built from `frontend/` source | Used when build succeeds |

### 2. What `src/main/resources/static/` Contains (Committed in Git)

```
src/main/resources/static/
├── index.html          ← OLD (644 bytes, references main.efb11a1f.js, NO poc-credentials)
├── static/js/
│   └── main.efb11a1f.js ← OLD bundle
└── ...
```

This is an old React build that was committed and is still in the repo.

### 3. How `pom.xml` Handles It

```xml
<!-- Line 146-155: Exclude static from default resources -->
<resources>
  <resource>
    <directory>src/main/resources</directory>
    <excludes>
      <exclude>static/**</exclude>   ← Prevents src/main/resources/static from being copied
    </excludes>
  </resource>
</resources>

<!-- Line 237-249: Copy frontend/build instead -->
<execution>
  <id>copy-frontend-build</id>
  <phase>prepare-package</phase>
  <configuration>
    <outputDirectory>${project.build.outputDirectory}/static</outputDirectory>
    <resources>
      <resource>
        <directory>${project.basedir}/frontend/build</directory>  ← Uses fresh build
      </resource>
    </resources>
  </configuration>
</execution>
```

So the pom is configured to ignore `src/main/resources/static` and use `frontend/build` instead.

---

## Build Flow Verification

### Docker Build (used for AWS deploy)

```
Stage 1 (Node):
  COPY frontend/ → npm run build → /app/frontend/build (FRESH from frontend/ source)

Stage 2 (Maven):
  COPY src (includes old static, but excluded by pom)
  COPY --from=frontend-build /app/frontend/build ./frontend/build  ← FRESH build
  RUN mvn clean package -Pdocker
    - process-resources: copies src/main/resources EXCLUDING static → target/classes
    - prepare-package: copy frontend/build → target/classes/static  ← FRESH wins
    - jar: packages target/classes into JAR
```

**Result**: JAR contains the fresh frontend (main.3eb8b5f1.js, poc-credentials). Verified.

### Local `mvn package -Pdocker` (no Docker)

- `npm-build` is disabled (phase: none).
- `frontend/build` does not exist.
- `copy-resources` logs: `skip non existing resourceDirectory frontend/build`.
- JAR ends up with no static content.

### Local `mvn package` (without -Pdocker)

- `npm run build` runs in `generate-resources`.
- `frontend/build` is created from current `frontend/` source.
- `copy-frontend-build` copies it into the JAR.
- JAR contains the fresh frontend.

---

## Why Changes Don’t Show on the Live Site

The build pipeline is correct. The problem is deployment, not the build:

1. AWS deployments were failing (timeouts, Docker build on EB, etc.).
2. The new image (with credentials) was never successfully deployed.
3. The live site is still running the old version.

---

## Confirmed Solution

### 1. Remove `src/main/resources/static` from the Repo

It is a build artifact and should not be committed. Removing it:

- Avoids confusion about which frontend is used.
- Prevents accidental use if the pom is changed.
- Makes the build intent clear.

### 2. Keep Current `pom.xml` Logic

- Exclude `static/**` from `src/main/resources`.
- Use `frontend/build` via `copy-frontend-build` in `prepare-package`.

### 3. Ensure Successful Deployment

- `.ebignore` is set so EB pulls the image from ECR instead of building.
- Deployment timeout is increased.
- Run `./deploy-aws.sh` and wait for the deployment to complete successfully.

---

## Summary

| Question | Answer |
|----------|--------|
| Is there a pre-built frontend in the repo? | Yes: `src/main/resources/static/` |
| Does the backend use it? | No. `pom.xml` excludes it and uses `frontend/build` instead. |
| Is the Docker build correct? | Yes. Verified: JAR contains fresh frontend with poc-credentials. |
| Why don’t changes show on the live site? | Deployments failed; the new version was never deployed. |
| What to do? | Remove `src/main/resources/static`, keep the pom as is, and fix deployment. |
