const fs = require("fs/promises");
const path = require("path");

const ids = [
  // массив идентификаторов
];

const CONCURRENCY = 32;

const violations = [];

function addViolation(pageId, message) {
  violations.push(`[page_${pageId}] ${message}`);
}

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function isValidJsonFile(filePath) {
  try {
    const content = await fs.readFile(filePath, "utf8");
    JSON.parse(content);
    return true;
  } catch {
    return false;
  }
}

async function checkJsonFile(pageId, dir, fileName) {
  const filePath = path.join(dir, fileName);

  if (!(await exists(filePath))) {
    addViolation(pageId, `отсутствует файл ${fileName}`);
    return;
  }

  let stat;

  try {
    stat = await fs.stat(filePath);
  } catch (err) {
    addViolation(pageId, `не удалось прочитать ${fileName}: ${err.message}`);
    return;
  }

  if (!stat.isFile()) {
    addViolation(pageId, `${fileName} существует, но не является файлом`);
    return;
  }

  if (!(await isValidJsonFile(filePath))) {
    addViolation(pageId, `${fileName} содержит невалидный JSON`);
  }
}

async function checkAttachments(pageId, attachmentsDir) {
  const stack = [attachmentsDir];

  while (stack.length) {
    const currentDir = stack.pop();

    let entries;

    try {
      entries = await fs.readdir(currentDir, {
        withFileTypes: true,
      });
    } catch (err) {
      addViolation(
        pageId,
        `не удалось прочитать каталог ${currentDir}: ${err.message}`
      );
      continue;
    }

    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);

      if (entry.isDirectory()) {
        stack.push(fullPath);
        continue;
      }

      if (entry.isFile()) {
        try {
          const stat = await fs.stat(fullPath);

          if (stat.size === 0) {
            addViolation(
              pageId,
              `файл ${path.relative(
                attachmentsDir,
                fullPath
              )} имеет нулевой размер`
            );
          }
        } catch (err) {
          addViolation(
            pageId,
            `не удалось прочитать файл ${fullPath}: ${err.message}`
          );
        }
      }
    }
  }
}

async function validatePage(pageId) {
  const pageDir = path.resolve(`page_${pageId}`);

  if (!(await exists(pageDir))) {
    addViolation(pageId, "папка отсутствует");
    return;
  }

  const pageStat = await fs.stat(pageDir);

  if (!pageStat.isDirectory()) {
    addViolation(pageId, "объект существует, но не является папкой");
    return;
  }

  await Promise.all([
    checkJsonFile(pageId, pageDir, "meta.json"),
    checkJsonFile(pageId, pageDir, "comments.json"),
    checkJsonFile(pageId, pageDir, "attachments.json"),
  ]);

  const attachmentsDir = path.join(pageDir, "attachments");

  if (!(await exists(attachmentsDir))) {
    addViolation(pageId, "отсутствует папка attachments");
  } else {
    const stat = await fs.stat(attachmentsDir);

    if (!stat.isDirectory()) {
      addViolation(pageId, "attachments существует, но не является папкой");
    } else {
      await checkAttachments(pageId, attachmentsDir);
    }
  }

  let entries;

  try {
    entries = await fs.readdir(pageDir, {
      withFileTypes: true,
    });
  } catch (err) {
    addViolation(pageId, `не удалось прочитать каталог: ${err.message}`);
    return;
  }

  const versionDirs = entries.filter(
    (e) => e.isDirectory() && /^v\d+$/.test(e.name)
  );

  if (versionDirs.length === 0) {
    addViolation(pageId, "не найдено ни одной папки вида v{X}");
    return;
  }

  for (const versionDir of versionDirs) {
    const contentJson = path.join(
      pageDir,
      versionDir.name,
      "content.json"
    );

    if (!(await exists(contentJson))) {
      addViolation(
        pageId,
        `в ${versionDir.name} отсутствует content.json`
      );
      continue;
    }

    const stat = await fs.stat(contentJson);

    if (!stat.isFile()) {
      addViolation(
        pageId,
        `${versionDir.name}/content.json не является файлом`
      );
      continue;
    }

    if (!(await isValidJsonFile(contentJson))) {
      addViolation(
        pageId,
        `${versionDir.name}/content.json содержит невалидный JSON`
      );
    }
  }
}

async function runWithConcurrency(items, worker, concurrency) {
  let index = 0;

  async function runner() {
    while (true) {
      const current = index++;

      if (current >= items.length) {
        return;
      }

      await worker(items[current]);
    }
  }

  await Promise.all(
    Array.from(
      { length: Math.min(concurrency, items.length) },
      runner
    )
  );
}

async function main() {
  const started = Date.now();

  await runWithConcurrency(
    ids,
    validatePage,
    CONCURRENCY
  );

  console.log(
    `Проверено страниц: ${ids.length}`
  );

  console.log(
    `Найдено нарушений: ${violations.length}`
  );

  if (violations.length) {
    console.log("\nНарушения:\n");
    for (const v of violations) {
      console.log(v);
    }
  }

  console.log(
    `\nВремя выполнения: ${(
      (Date.now() - started) /
      1000
    ).toFixed(1)} сек`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
