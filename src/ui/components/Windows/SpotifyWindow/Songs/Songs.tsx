import { AgGridReactProps } from "ag-grid-react";
import dayjs from "dayjs";
import { useMemo, useState } from "react";

import { exhaustive } from "../../../../../utils/typeUtils";
import { useSpotifyStore } from "../../../../../zustand";
import { usePopulateSongs } from "../../../../hooks/usePopulateSongs";
import { Dropdown, ListItem } from "../../../Dropdown";
import { Grid } from "../../../Grid";
import { SimpleDrawer } from "../../../SimpleDrawer";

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

  const tracks = useSortedSongs({ sortBy, reverse: false });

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
        {!loading &&
          tracks &&
          tracks.map((track, i) => (
            <div key={track.track.id}>
              {i}:{track.track.name}
            </div>
          ))}
      </SimpleDrawer>
      {!loading && <SongsGrid />}
    </>
  );
}

function SongsGrid() {
  const tracks = useSpotifyStore((state) => state.tracks);

  const gridDate = useMemo(() => {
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

  return <Grid data={gridDate} />;
}

function useSortedSongs({
  sortBy,
  reverse,
}: {
  sortBy: SongsSort;
  reverse: boolean;
}) {
  const tracks = useSpotifyStore((state) => state.tracks);

  const sortedSongs = useMemo(() => {
    if (tracks === null) {
      return null;
    }

    let sortTracks:
      | ((
          a: SpotifyApi.SavedTrackObject,
          b: SpotifyApi.SavedTrackObject
        ) => number)
      | null = null;

    switch (sortBy) {
      case "track":
        sortTracks = (a, b) => {
          return a.track.name.localeCompare(b.track.name);
        };
        break;
      case "artist":
        sortTracks = (a, b) => {
          return a.track.artists[0].name.localeCompare(b.track.artists[0].name);
        };
        break;
      case "album":
        sortTracks = (a, b) => {
          return a.track.album.name.localeCompare(b.track.album.name);
        };
        break;
      case "added":
        sortTracks = (a, b) => {
          return dayjs(a.added_at).isBefore(dayjs(b.added_at)) ? 1 : -1;
        };
        break;
      case "release":
        sortTracks = (a, b) => {
          return dayjs(a.track.album.release_date).isBefore(
            dayjs(b.track.album.release_date)
          )
            ? 1
            : -1;
        };
        break;
      case "length":
        sortTracks = (a, b) => {
          return a.track.duration_ms - b.track.duration_ms;
        };
        break;
      default:
        exhaustive("song sort", sortBy);
    }

    if (sortTracks === null) {
      return null;
    }

    const sorted = structuredClone(tracks);
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore so lame, tsc flags sorttracks as maybe null here, which it isnt
    sorted.sort((a, b) => (reverse ? sortTracks(b, a) : sortTracks(a, b)));
    return sorted;
  }, [reverse, sortBy, tracks]);

  return sortedSongs;
}
