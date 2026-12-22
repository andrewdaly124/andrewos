import { AgGridReactProps } from "ag-grid-react";
import dayjs from "dayjs";
import { useCallback, useMemo, useState } from "react";

import { exhaustive } from "../../../../../utils/typeUtils";
import { useSpotifyStore } from "../../../../../zustand";
import { usePopulateSongs } from "../../../../hooks/usePopulateSongs";
import { Dropdown, ListItem } from "../../../Dropdown";
import { Grid } from "../../../Grid";
import { SimpleDrawer } from "../../../SimpleDrawer";
import styles from "./Songs.module.scss";

const SORT_KEYS = [
  "track",
  "artist",
  "album",
  "added",
  "release",
  "length",
] as const;
type SongsSort = (typeof SORT_KEYS)[number];

const SORT_OPTIONS: Record<SongsSort, string> = {
  track: "Track Name",
  artist: "Artist Name",
  album: "Album Name",
  release: "Release Date",
  added: "Date Added",
  length: "Track Length",
};

const SORT_OPTIONS_ARR: ListItem<SongsSort>[] = (() => {
  const arr = [];
  for (const key of SORT_KEYS) {
    arr.push({ key: key, label: SORT_OPTIONS[key] });
  }
  return arr;
})();

export function Songs() {
  const { populateSongs, loading } = usePopulateSongs();

  const [sortBy, setSortBy] = useState<SongsSort>("track");

  //const tracks = useSortedSongs({ sortBy, reverse: false });

  return (
    <>
      <SimpleDrawer buttonText="Get Songs" onClick={populateSongs}>
        <Dropdown
          value={sortBy}
          onSelect={setSortBy}
          options={SORT_OPTIONS_ARR}
          placeholder="Sort by"
        />
        {loading && "Loading songs..."}
        {/*
        !loading &&
          tracks &&
          tracks.map((track, i) => (
            <div key={track.track.id}>
              {i}:{track.track.name}
            </div>
          ))
        */}
        {!loading && <SongsGrid />}
      </SimpleDrawer>
    </>
  );
}

function SongsGrid() {
  const tracks = useSpotifyStore((state) => state.tracks);
  const sortSongs = useSortSongs();

  const gridData = useMemo(() => {
    if (tracks === null) {
      return [];
    }

    const gridData: AgGridReactProps["rowData"] = [];

    for (const track of tracks) {
      gridData.push({
        title: track.track.name,
        artist: track.track.artists[0].name,
        album: track.track.album.name,
        release_date: dayjs(track.track.album.release_date).toString(),
        duration: track.track.duration_ms,
        added_at: dayjs(track.added_at).toString(),
      });
    }

    return gridData;
  }, [tracks]);

  const columnDefs: AgGridReactProps["columnDefs"] = [
    {
      field: "title",
      headerClass: styles.header,
      comparator: (a, b) => sortSongs("track")?.(a, b) ?? 0,
    },
    {
      field: "artist",
      headerClass: styles.header,
      comparator: (a, b) => sortSongs("artist")?.(a, b) ?? 0,
    },
    {
      field: "album",
      headerClass: styles.header,
      comparator: (a, b) => sortSongs("album")?.(a, b) ?? 0,
    },
    {
      field: "release_date",
      headerClass: styles.header,
      comparator: (a, b) => sortSongs("release")?.(a, b) ?? 0,
    },
    {
      field: "duration",
      headerClass: styles.header,
      comparator: (a, b) => sortSongs("length")?.(a, b) ?? 0,
    },
    {
      field: "added_at",
      headerClass: styles.header,
      comparator: (a, b) => sortSongs("added")?.(a, b) ?? 0,
    },
  ];

  return <Grid data={gridData} columnDefs={columnDefs} />;
}

function useSortedSongs({
  sortBy,
  reverse,
}: {
  sortBy: SongsSort;
  reverse: boolean;
}) {
  const tracks = useSpotifyStore((state) => state.tracks);
  const sortSongs = useSortSongs();

  const sortedSongs = useMemo(() => {
    const comparator = sortSongs(sortBy);

    if (tracks === null || comparator === null) {
      return null;
    }

    const sorted = structuredClone(tracks);
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore so lame, tsc flags sorttracks as maybe null here, which it isnt
    sorted.sort((a, b) => (reverse ? comparator(b, a) : comparator(a, b)));
    return sorted;
  }, [reverse, sortBy, sortSongs, tracks]);

  return sortedSongs;
}

function useSortSongs() {
  const sortSongs = useCallback((sortBy: SongsSort) => {
    let sortSongs: ((a: string, b: string) => number) | null = null;

    switch (sortBy) {
      case "track":
      case "artist":
      case "album":
        sortSongs = (a, b) => {
          return a.localeCompare(b) ?? 0;
        };
        break;
      case "release":
      case "added":
        sortSongs = (a, b) => {
          return dayjs(a).isBefore(dayjs(b)) ? 1 : -1;
        };
        break;
      case "length":
        sortSongs = (a, b) => {
          return Number(a) - Number(b);
        };
        break;
      default:
        exhaustive("song sort", sortBy);
    }

    return sortSongs;
  }, []);

  return sortSongs;
}
