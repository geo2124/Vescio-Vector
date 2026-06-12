const fs = require('fs');

let lines = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8').split('\n');

const correctClosures = [
  "                        )}",
  "                      </div>",
  "                  )}",
  "                </div>",
  "              </div>",
  "            </div>",
  "          )}"
];

lines.splice(4059, 7, ...correctClosures);
fs.writeFileSync('src/components/AcademyPage.tsx', lines.join('\n'));
