import { useCallback } from "react";
import {
  Button,
  Key,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
} from "react-aria-components";

import styles from "./Dropdown.module.scss";

export type ListItem<T> = {
  label: string;
  key: T;
};

type DropdownProps<T> = {
  value: T;
  options: ListItem<T>[];
  onSelect: (key: T) => void;
  placeholder?: string;
};

export function Dropdown<T = string>({
  value,
  options,
  onSelect,
  placeholder,
}: DropdownProps<T>) {
  // TODO (ada): can't i just use react aria components correctly
  const properLabel = options.find((option) => option.key === value)?.label;

  const onSelectWrapper = useCallback(
    (ariaKey: Key) => {
      // Why
      const ariaString = ariaKey.toString();

      if (!ariaString.includes("react-aria-")) {
        console.error("Weird aria key problem in dropdown");
        return;
      }

      // crazy
      const index = +ariaString.replace("react-aria-", "") - 1;
      if (index >= options.length || index < 0) {
        console.error("Dropdown options OOB, how did this happen?");
        return;
      }

      onSelect(options[index].key);
    },
    [onSelect, options]
  );

  // TODO (ada): as string?
  return (
    <Select
      selectedKey={value as string}
      onSelectionChange={onSelectWrapper}
      placeholder={placeholder}
      aria-label={`dropdown-${"testid"}`}
    >
      <Button className={styles.dropdown}>{properLabel ?? placeholder}</Button>
      <Popover>
        <ListBox className={styles.popover}>
          {options.map((option) => (
            <ListBoxItem className={styles.item} key={option.key as string}>
              {option.label}
            </ListBoxItem>
          ))}
        </ListBox>
      </Popover>
    </Select>
  );
}
