// Web worker for make-world13.mjs: builds one level per message, so several CPU cores can work at once.
import {themes, makeLevel} from './make-world13.mjs';
onmessage = ({data: {id, ms, salt}}) => {
  const theme = themes[Math.floor((id - 601) / 5)];
  postMessage({id, level: makeLevel(theme, id, ms, id * 7919 + salt * 104729)});
};
