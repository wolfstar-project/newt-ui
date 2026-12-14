---
"newtui": patch
---

The HTML `select-menu` plays its closing animation when it closes before the opening one ends. The close used to take the cancelled opening animation as its own end and hid the panel at once.
