<<<<<<< Updated upstream
export { cn } from "cn"
=======
import { createCn } from "cn/config"

/**
 * `cn`, taught the type scale in globals.css. Unconfigured, it reads
 * `text-body` as a colour and drops the colour class beside it.
 * Import it from here, never straight from "cn".
 */
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [
        { text: ["label", "small", "body", "lead", "title", "h3", "stat", "h2", "h1"] },
      ],
    },
  },
})
>>>>>>> Stashed changes
