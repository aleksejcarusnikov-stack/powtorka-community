# Contributing to Powtórka

Thanks for helping make Polish practice easier for beginners. Before a large change, open an issue describing the learner problem and the expected behaviour. Small documentation fixes and specific language corrections are welcome.

## Bug reports

Include the browser/device, the feature, the steps to reproduce, the expected result and the actual result. Avoid uploading personal study backups, student data, credentials or copyrighted textbook material.

## Language corrections

Quote only the relevant app entry (Polish, Russian and context), suggest the correct form or meaning, and explain the difference. Please avoid importing copyrighted exercise banks, commercial textbook pages or datasets without compatible licensing. New examples should be independently written. For multiple-choice tasks, make sure alternative answers cannot also be correct in the given context.

## Code changes

Keep the app static, responsive and local-first. Avoid services that transmit study text without a deliberate, documented opt-in. Test with `node tests/smoke.cjs` and try the affected view manually. Avoid collecting usage statistics by default. Keep pull requests focused and describe how the change was checked.
