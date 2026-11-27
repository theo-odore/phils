import React from 'react';
import arrow_back from '@material-design-icons/svg/filled/arrow_back.svg?raw';
import arrow_forward from '@material-design-icons/svg/filled/arrow_forward.svg?raw';
import bookmark from '@material-design-icons/svg/filled/bookmark.svg?raw';
import bookmark_border from '@material-design-icons/svg/filled/bookmark_border.svg?raw';
import clear from '@material-design-icons/svg/filled/clear.svg?raw';
import dark_mode from '@material-design-icons/svg/filled/dark_mode.svg?raw';
import explore from '@material-design-icons/svg/filled/explore.svg?raw';
import format_quote from '@material-design-icons/svg/filled/format_quote.svg?raw';
import help_outline from '@material-design-icons/svg/filled/help_outline.svg?raw';
import info from '@material-design-icons/svg/filled/info.svg?raw';
import light_mode from '@material-design-icons/svg/filled/light_mode.svg?raw';
import lightbulb from '@material-design-icons/svg/filled/lightbulb.svg?raw';
import menu_book from '@material-design-icons/svg/filled/menu_book.svg?raw';
import person from '@material-design-icons/svg/filled/person.svg?raw';
import person_outline from '@material-design-icons/svg/filled/person_outline.svg?raw';
import search from '@material-design-icons/svg/filled/search.svg?raw';
import share from '@material-design-icons/svg/filled/share.svg?raw';
import warning_amber from '@material-design-icons/svg/filled/warning_amber.svg?raw';
import explore_outline from '@material-design-icons/svg/outlined/explore.svg?raw';

const ICONS = {
  arrow_back,
  arrow_forward,
  bookmark,
  bookmark_border,
  clear,
  dark_mode,
  explore,
  format_quote,
  help_outline,
  info,
  light_mode,
  lightbulb,
  menu_book,
  person,
  person_outline,
  search,
  share,
  warning_amber,
  explore_outline,
};

export function Icon({ name, outline = false, size = 24 }) {
  const svg = ICONS[outline ? `${name}_outline` : name];
  return (
    <span
      className="icon"
      style={{ width: size, height: size }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: svg || '' }}
    />
  );
}
