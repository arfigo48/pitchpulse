"use client";
import ExtrasPanel from "./ExtrasPanel";
import TeamBadge from "./TeamBadge";
import { useEffect } from "react";

import React, { useMemo, useState } from "react";
import LiveApiFootballCard from "./LiveApiFootballCard";

type Team = { name: string; pos: number; mp: number; gd: number; pts: number; gf?: number; ga?: number; xgf?: number };
type League = { name: string; short: string; flag: string; avg: number; homeAdv: number; teams: Team[] };

const LEAGUES: Record<string, League> = {
  liga1: {
    name: "Liga 1 Indonesia", short: "Liga 1", flag: "🇮🇩", avg: 1.47, homeAdv: 1.24,
    teams: [
      { name: "Dewa United", pos: 1, mp: 17, gd: 21, pts: 37, xgf: 1.86 },
      { name: "Persija Jakarta", pos: 2, mp: 17, gd: 21, pts: 36, xgf: 1.57 },
      { name: "Persita Tangerang", pos: 3, mp: 16, gd: 12, pts: 32, xgf: 1.29 },
      { name: "Bali United", pos: 4, mp: 17, gd: 20, pts: 30, xgf: 1.56 },
      { name: "Persib Bandung", pos: 5, mp: 16, gd: 13, pts: 30, xgf: 1.69 },
      { name: "Bhayangkara FC", pos: 6, mp: 17, gd: 3, pts: 27, xgf: 1.40 },
      { name: "Madura United", pos: 7, mp: 16, gd: 5, pts: 25, xgf: 1.41 },
      { name: "Malut United", pos: 8, mp: 17, gd: 0, pts: 24, xgf: 1.47 },
      { name: "Borneo FC", pos: 9, mp: 15, gd: 4, pts: 23, xgf: 1.41 },
      { name: "Persik Kediri", pos: 10, mp: 17, gd: -1, pts: 23, xgf: 1.44 },
      { name: "PSM Makassar", pos: 11, mp: 17, gd: -5, pts: 22, xgf: 1.23 },
      { name: "Adhyaksa FC", pos: 12, mp: 17, gd: -10, pts: 22, xgf: 1.10 },
      { name: "PSIM Yogyakarta", pos: 13, mp: 17, gd: -4, pts: 19, xgf: 1.39 },
      { name: "Arema FC", pos: 14, mp: 16, gd: -9, pts: 18, xgf: 1.16 },
      { name: "Garudayaksa FC", pos: 15, mp: 17, gd: -19, pts: 17, xgf: 1.09 },
      { name: "Persebaya Surabaya", pos: 16, mp: 17, gd: -12, pts: 14, xgf: 1.51 },
      { name: "PSS Sleman", pos: 17, mp: 17, gd: -11, pts: 13, xgf: 1.35 },
      { name: "Persijap Jepara", pos: 18, mp: 17, gd: -28, pts: 2, xgf: 1.22 },
    ],
  },
  epl: {
    name: "Premier League", short: "EPL", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", avg: 1.39, homeAdv: 1.18,
    teams: [
      { name: "Arsenal", pos: 1, mp: 17, gf: 29, ga: 15, gd: 14, pts: 38 },
      { name: "Manchester City", pos: 2, mp: 17, gf: 34, ga: 22, gd: 12, pts: 34 },
      { name: "Brighton", pos: 3, mp: 17, gf: 36, ga: 11, gd: 25, pts: 33 },
      { name: "Liverpool", pos: 4, mp: 17, gf: 24, ga: 17, gd: 7, pts: 30 },
      { name: "Aston Villa", pos: 5, mp: 17, gf: 31, ga: 23, gd: 8, pts: 28 },
      { name: "Leeds United", pos: 6, mp: 17, gf: 22, ga: 14, gd: 8, pts: 27 },
      { name: "Brentford", pos: 7, mp: 17, gf: 29, ga: 17, gd: 12, pts: 26 },
      { name: "Chelsea", pos: 8, mp: 17, gf: 33, ga: 30, gd: 3, pts: 26 },
      { name: "Hull City", pos: 9, mp: 17, gf: 23, ga: 17, gd: 6, pts: 25 },
      { name: "Newcastle United", pos: 10, mp: 17, gf: 26, ga: 23, gd: 3, pts: 25 },
      { name: "Tottenham Hotspur", pos: 11, mp: 17, gf: 18, ga: 17, gd: 1, pts: 23 },
      { name: "Bournemouth", pos: 12, mp: 17, gf: 22, ga: 23, gd: -1, pts: 23 },
      { name: "Nottingham Forest", pos: 13, mp: 17, gf: 17, ga: 23, gd: -6, pts: 18 },
      { name: "Everton", pos: 14, mp: 17, gf: 18, ga: 25, gd: -7, pts: 18 },
      { name: "Sunderland", pos: 15, mp: 17, gf: 16, ga: 25, gd: -9, pts: 17 },
      { name: "Coventry City", pos: 16, mp: 17, gf: 18, ga: 37, gd: -19, pts: 16 },
      { name: "Manchester United", pos: 17, mp: 17, gf: 23, ga: 35, gd: -12, pts: 14 },
      { name: "Fulham", pos: 18, mp: 17, gf: 15, ga: 27, gd: -12, pts: 13 },
      { name: "Crystal Palace", pos: 19, mp: 17, gf: 23, ga: 39, gd: -16, pts: 13 },
      { name: "Ipswich Town", pos: 20, mp: 17, gf: 18, ga: 35, gd: -17, pts: 13 },
    ],
  },
  laliga: {
    name: "La Liga", short: "La Liga", flag: "🇪🇸", avg: 1.52, homeAdv: 1.19,
    teams: [
      { name: "FC Barcelona", pos: 1, mp: 18, gf: 71, ga: 18, gd: 53, pts: 51 },
      { name: "Real Madrid", pos: 2, mp: 18, gf: 47, ga: 14, gd: 33, pts: 43 },
      { name: "Atlético Madrid", pos: 3, mp: 18, gf: 39, ga: 22, gd: 17, pts: 38 },
      { name: "Real Betis", pos: 4, mp: 17, gf: 29, ga: 25, gd: 4, pts: 31 },
      { name: "Sevilla FC", pos: 5, mp: 17, gf: 32, ga: 23, gd: 9, pts: 29 },
      { name: "Athletic Bilbao", pos: 6, mp: 17, gf: 28, ga: 18, gd: 10, pts: 27 },
      { name: "Villarreal CF", pos: 7, mp: 17, gf: 29, ga: 21, gd: 8, pts: 27 },
      { name: "Real Sociedad", pos: 8, mp: 18, gf: 28, ga: 37, gd: -9, pts: 25 },
      { name: "Deportivo Alavés", pos: 9, mp: 17, gf: 27, ga: 24, gd: 3, pts: 24 },
      { name: "Espanyol", pos: 10, mp: 17, gf: 19, ga: 17, gd: 2, pts: 21 },
      { name: "Rayo Vallecano", pos: 11, mp: 17, gf: 21, ga: 32, gd: -11, pts: 21 },
      { name: "Racing Santander", pos: 12, mp: 17, gf: 25, ga: 40, gd: -15, pts: 21 },
      { name: "Deportivo A Coruña", pos: 13, mp: 17, gf: 20, ga: 27, gd: -7, pts: 19 },
      { name: "Osasuna", pos: 14, mp: 17, gf: 17, ga: 32, gd: -15, pts: 19 },
      { name: "Valencia CF", pos: 15, mp: 17, gf: 15, ga: 25, gd: -10, pts: 17 },
      { name: "Getafe CF", pos: 16, mp: 17, gf: 9, ga: 26, gd: -17, pts: 16 },
      { name: "Celta Vigo", pos: 17, mp: 17, gf: 14, ga: 21, gd: -7, pts: 14 },
      { name: "Levante UD", pos: 18, mp: 17, gf: 22, ga: 31, gd: -9, pts: 13 },
      { name: "Elche CF", pos: 19, mp: 17, gf: 17, ga: 28, gd: -11, pts: 12 },
      { name: "Málaga CF", pos: 20, mp: 17, gf: 15, ga: 43, gd: -28, pts: 5 },
    ],
  },
  seriea: {
    name: "Serie A", short: "Serie A", flag: "🇮🇹", avg: 1.56, homeAdv: 1.16,
    teams: [
      { name: "S.S. Lazio", pos: 1, mp: 16, gf: 40, ga: 15, gd: 25, pts: 42 },
      { name: "Inter Milan", pos: 2, mp: 16, gf: 48, ga: 25, gd: 23, pts: 37 },
      { name: "AC Milan", pos: 3, mp: 16, gf: 32, ga: 16, gd: 16, pts: 35 },
      { name: "AS Roma", pos: 4, mp: 16, gf: 41, ga: 17, gd: 24, pts: 33 },
      { name: "Como 1907", pos: 5, mp: 16, gf: 26, ga: 14, gd: 12, pts: 33 },
      { name: "Juventus", pos: 6, mp: 16, gf: 27, ga: 17, gd: 10, pts: 27 },
      { name: "Frosinone", pos: 7, mp: 16, gf: 37, ga: 32, gd: 5, pts: 27 },
      { name: "Bologna", pos: 8, mp: 16, gf: 22, ga: 18, gd: 4, pts: 25 },
      { name: "Atalanta", pos: 9, mp: 16, gf: 30, ga: 29, gd: 1, pts: 23 },
      { name: "Napoli", pos: 10, mp: 16, gf: 22, ga: 18, gd: 4, pts: 21 },
      { name: "Torino", pos: 11, mp: 16, gf: 22, ga: 25, gd: -3, pts: 19 },
      { name: "Monza", pos: 12, mp: 16, gf: 26, ga: 31, gd: -5, pts: 19 },
      { name: "Cagliari", pos: 13, mp: 16, gf: 11, ga: 22, gd: -11, pts: 17 },
      { name: "Genoa", pos: 14, mp: 16, gf: 15, ga: 27, gd: -12, pts: 17 },
      { name: "Sassuolo", pos: 15, mp: 16, gf: 22, ga: 34, gd: -12, pts: 15 },
      { name: "Lecce", pos: 16, mp: 16, gf: 15, ga: 33, gd: -18, pts: 13 },
      { name: "Fiorentina", pos: 17, mp: 16, gf: 21, ga: 34, gd: -13, pts: 12 },
      { name: "Udinese", pos: 18, mp: 16, gf: 18, ga: 33, gd: -15, pts: 12 },
      { name: "Venezia", pos: 19, mp: 16, gf: 11, ga: 28, gd: -17, pts: 11 },
      { name: "Parma", pos: 20, mp: 16, gf: 12, ga: 30, gd: -18, pts: 11 },
    ],
  },
  bundesliga: {
    name: "Bundesliga", short: "Bundesliga", flag: "🇩🇪", avg: 1.72, homeAdv: 1.18,
    teams: [
      { name: "Bayer Leverkusen", pos: 1, mp: 14, gf: 36, ga: 20, gd: 16, pts: 31 },
      { name: "SC Freiburg", pos: 2, mp: 14, gf: 30, ga: 15, gd: 15, pts: 30 },
      { name: "Borussia Dortmund", pos: 3, mp: 14, gf: 23, ga: 13, gd: 10, pts: 30 },
      { name: "Bayern München", pos: 4, mp: 14, gf: 34, ga: 13, gd: 21, pts: 29 },
      { name: "RB Leipzig", pos: 5, mp: 14, gf: 38, ga: 23, gd: 15, pts: 25 },
      { name: "FC Augsburg", pos: 6, mp: 14, gf: 34, ga: 27, gd: 7, pts: 21 },
      { name: "SV Elversberg", pos: 7, mp: 14, gf: 27, ga: 28, gd: -1, pts: 20 },
      { name: "Eintracht Frankfurt", pos: 8, mp: 14, gf: 23, ga: 29, gd: -6, pts: 20 },
      { name: "Werder Bremen", pos: 9, mp: 14, gf: 25, ga: 25, gd: 0, pts: 19 },
      { name: "TSG Hoffenheim", pos: 10, mp: 14, gf: 25, ga: 25, gd: 0, pts: 19 },
      { name: "1. FC Köln", pos: 11, mp: 14, gf: 22, ga: 20, gd: 2, pts: 17 },
      { name: "1. FSV Mainz 05", pos: 12, mp: 14, gf: 27, ga: 30, gd: -3, pts: 17 },
      { name: "VfB Stuttgart", pos: 13, mp: 14, gf: 22, ga: 25, gd: -3, pts: 17 },
      { name: "Hamburger SV", pos: 14, mp: 14, gf: 14, ga: 29, gd: -15, pts: 17 },
      { name: "SC Paderborn 07", pos: 15, mp: 14, gf: 19, ga: 24, gd: -5, pts: 13 },
      { name: "FC Schalke 04", pos: 16, mp: 14, gf: 11, ga: 22, gd: -11, pts: 13 },
      { name: "1. FC Union Berlin", pos: 17, mp: 14, gf: 12, ga: 37, gd: -25, pts: 7 },
      { name: "Borussia Mönchengladbach", pos: 18, mp: 14, gf: 19, ga: 36, gd: -17, pts: 6 },
    ],
  },
  ligue1: {
    name: "Ligue 1", short: "Ligue 1", flag: "🇫🇷", avg: 1.48, homeAdv: 1.17,
    teams: [
      { name: "PSG", pos: 1, mp: 14, gf: 31, ga: 12, gd: 19, pts: 35 },
      { name: "Marseille", pos: 2, mp: 14, gf: 29, ga: 18, gd: 11, pts: 26 },
      { name: "Paris FC", pos: 3, mp: 14, gf: 21, ga: 13, gd: 8, pts: 24 },
      { name: "Lyon", pos: 4, mp: 14, gf: 20, ga: 15, gd: 5, pts: 23 },
      { name: "AS Monaco", pos: 5, mp: 14, gf: 21, ga: 18, gd: 3, pts: 23 },
      { name: "Stade Rennais", pos: 6, mp: 14, gf: 32, ga: 30, gd: 2, pts: 23 },
      { name: "LOSC Lille", pos: 7, mp: 14, gf: 16, ga: 13, gd: 3, pts: 22 },
      { name: "FC Lorient", pos: 8, mp: 14, gf: 14, ga: 11, gd: 3, pts: 22 },
      { name: "Brest", pos: 9, mp: 14, gf: 23, ga: 17, gd: 6, pts: 21 },
      { name: "RC Lens", pos: 10, mp: 14, gf: 25, ga: 20, gd: 5, pts: 20 },
      { name: "OGC Nice", pos: 11, mp: 14, gf: 22, ga: 19, gd: 3, pts: 20 },
      { name: "Toulouse", pos: 12, mp: 14, gf: 20, ga: 20, gd: 0, pts: 18 },
      { name: "Le Mans", pos: 13, mp: 14, gf: 17, ga: 24, gd: -7, pts: 15 },
      { name: "Troyes", pos: 14, mp: 14, gf: 13, ga: 24, gd: -11, pts: 14 },
      { name: "Strasbourg", pos: 15, mp: 14, gf: 21, ga: 27, gd: -6, pts: 13 },
      { name: "Auxerre", pos: 16, mp: 14, gf: 16, ga: 29, gd: -13, pts: 13 },
      { name: "Angers", pos: 17, mp: 14, gf: 13, ga: 30, gd: -17, pts: 11 },
      { name: "Le Havre", pos: 18, mp: 14, gf: 14, ga: 28, gd: -14, pts: 8 },
    ],
  },
  liga2: {
    name: "Liga 2 Indonesia", short: "Liga 2", flag: "🇮🇩", avg: 1.43, homeAdv: 1.18,
    teams: [
      { name: "PSPS Pekanbaru", pos: 1, mp: 14, gd: 12, pts: 32, gf: 25, ga: 13, xgf: 1.79 },
      { name: "Kendal Tornado FC", pos: 2, mp: 14, gd: 28, pts: 31, gf: 38, ga: 10, xgf: 2.71 },
      { name: "PSMS Medan", pos: 3, mp: 14, gd: 22, pts: 30, gf: 33, ga: 11, xgf: 2.36 },
      { name: "PSIS Semarang", pos: 4, mp: 14, gd: 12, pts: 27, gf: 24, ga: 12, xgf: 1.71 },
      { name: "PS Barito Putera", pos: 5, mp: 14, gd: 15, pts: 27, gf: 29, ga: 14, xgf: 2.07 },
      { name: "RANS Nusantara FC", pos: 6, mp: 14, gd: 7, pts: 25, gf: 30, ga: 23, xgf: 2.14 },
      { name: "Persela Lamongan", pos: 7, mp: 14, gd: 11, pts: 24, gf: 27, ga: 16, xgf: 1.93 },
      { name: "Persipura Jayapura", pos: 8, mp: 14, gd: 12, pts: 23, gf: 29, ga: 17, xgf: 2.07 },
      { name: "Persikad Depok", pos: 9, mp: 14, gd: 2, pts: 22, gf: 23, ga: 21, xgf: 1.64 },
      { name: "Semen Padang FC", pos: 10, mp: 14, gd: 3, pts: 21, gf: 16, ga: 13, xgf: 1.14 },
      { name: "Sumsel United FC", pos: 11, mp: 14, gd: 5, pts: 20, gf: 22, ga: 17, xgf: 1.57 },
      { name: "De Red FC", pos: 12, mp: 14, gd: 7, pts: 20, gf: 21, ga: 14, xgf: 1.50 },
      { name: "Persiraja Banda Aceh", pos: 13, mp: 14, gd: -4, pts: 17, gf: 16, ga: 20, xgf: 1.14 },
      { name: "Deltras FC", pos: 14, mp: 14, gd: -4, pts: 17, gf: 20, ga: 24, xgf: 1.43 },
      { name: "Persis Solo", pos: 15, mp: 14, gd: 0, pts: 13, gf: 22, ga: 22, xgf: 1.57 },
      { name: "PSGC Ciamis", pos: 16, mp: 14, gd: -13, pts: 10, gf: 12, ga: 25, xgf: 0.86 },
      { name: "Adhyaksa FC Bekasi", pos: 17, mp: 14, gd: -4, pts: 9, gf: 13, ga: 17, xgf: 0.93 },
      { name: "Persiba Balikpapan", pos: 18, mp: 14, gd: -12, pts: 5, gf: 14, ga: 26, xgf: 1.00 },
      { name: "Persiku Kudus", pos: 19, mp: 14, gd: -35, pts: 2, gf: 10, ga: 45, xgf: 0.71 },
      { name: "PSBS Biak", pos: 20, mp: 14, gd: -64, pts: -4, gf: 3, ga: 67, xgf: 0.21 },
    ],
  },
  j1: {
    name: "J1 League Jepang", short: "J1 League", flag: "🇯🇵", avg: 1.39, homeAdv: 1.12,
    teams: [
      { name: "FC Tokyo", pos: 1, mp: 20, gd: 31, pts: 45, gf: 43, ga: 12, xgf: 2.15 },
      { name: "Sanfrecce Hiroshima", pos: 2, mp: 20, gd: 25, pts: 38, gf: 44, ga: 19, xgf: 2.20 },
      { name: "Kashiwa Reysol", pos: 3, mp: 20, gd: 8, pts: 38, gf: 35, ga: 27, xgf: 1.75 },
      { name: "Machida Zelvia", pos: 4, mp: 20, gd: 22, pts: 37, gf: 37, ga: 15, xgf: 1.85 },
      { name: "Vissel Kobe", pos: 5, mp: 19, gd: 11, pts: 36, gf: 32, ga: 21, xgf: 1.68 },
      { name: "Kawasaki Frontale", pos: 6, mp: 20, gd: 11, pts: 34, gf: 39, ga: 28, xgf: 1.95 },
      { name: "Yokohama F. Marinos", pos: 7, mp: 20, gd: 7, pts: 31, gf: 28, ga: 21, xgf: 1.40 },
      { name: "Kashima Antlers", pos: 8, mp: 20, gd: 4, pts: 31, gf: 37, ga: 33, xgf: 1.85 },
      { name: "Fagiano Okayama", pos: 9, mp: 20, gd: -7, pts: 26, gf: 22, ga: 29, xgf: 1.10 },
      { name: "Kyoto Sanga", pos: 10, mp: 19, gd: 1, pts: 25, gf: 31, ga: 30, xgf: 1.63 },
      { name: "Gamba Osaka", pos: 11, mp: 20, gd: -5, pts: 25, gf: 21, ga: 26, xgf: 1.05 },
      { name: "JEF United Chiba", pos: 12, mp: 20, gd: -6, pts: 25, gf: 26, ga: 32, xgf: 1.30 },
      { name: "Urawa Red Diamonds", pos: 13, mp: 20, gd: -11, pts: 25, gf: 27, ga: 38, xgf: 1.35 },
      { name: "Nagoya Grampus", pos: 14, mp: 20, gd: -10, pts: 23, gf: 19, ga: 29, xgf: 0.95 },
      { name: "Shimizu S-Pulse", pos: 15, mp: 20, gd: -13, pts: 23, gf: 18, ga: 31, xgf: 0.90 },
      { name: "Mito HollyHock", pos: 16, mp: 20, gd: -11, pts: 21, gf: 18, ga: 29, xgf: 0.90 },
      { name: "Cerezo Osaka", pos: 17, mp: 20, gd: -17, pts: 19, gf: 21, ga: 38, xgf: 1.05 },
      { name: "Tokyo Verdy", pos: 18, mp: 20, gd: -15, pts: 18, gf: 15, ga: 30, xgf: 0.75 },
      { name: "V-Varen Nagasaki", pos: 19, mp: 20, gd: -8, pts: 16, gf: 21, ga: 29, xgf: 1.05 },
      { name: "Avispa Fukuoka", pos: 20, mp: 20, gd: -17, pts: 9, gf: 17, ga: 34, xgf: 0.85 },
    ],
  },
};

const UPCOMING = [
  { league: "liga1", home: "Borneo FC", away: "Madura United", waktu: "Sen, 28 Des 2026 • 19:00 WIB", week: "Pekan 17" },
  { league: "epl", home: "Hull City", away: "Leeds United", waktu: "Rab, 30 Des 2026 • 02:30 WIB", week: "Pekan 18" },
  { league: "epl", home: "Tottenham Hotspur", away: "Brighton", waktu: "Rab, 30 Des 2026 • 02:30 WIB", week: "Pekan 18" },
  { league: "epl", home: "Everton", away: "Manchester City", waktu: "Rab, 30 Des 2026 • 03:15 WIB", week: "Pekan 18" },
  { league: "epl", home: "Crystal Palace", away: "Bournemouth", waktu: "Kam, 31 Des 2026 • 02:30 WIB", week: "Pekan 18" },
  { league: "epl", home: "Coventry City", away: "Brentford", waktu: "Kam, 31 Des 2026 • 02:30 WIB", week: "Pekan 18" },
  { league: "epl", home: "Fulham", away: "Arsenal", waktu: "Kam, 31 Des 2026 • 02:30 WIB", week: "Pekan 18" },
  { league: "epl", home: "Manchester United", away: "Sunderland", waktu: "Kam, 31 Des 2026 • 02:30 WIB", week: "Pekan 18" },
  { league: "epl", home: "Newcastle United", away: "Nottingham Forest", waktu: "Kam, 31 Des 2026 • 02:30 WIB", week: "Pekan 18" },
  { league: "epl", home: "Aston Villa", away: "Liverpool", waktu: "Kam, 31 Des 2026 • 03:15 WIB", week: "Pekan 18" },
  { league: "epl", home: "Ipswich Town", away: "Chelsea", waktu: "Kam, 31 Des 2026 • 03:15 WIB", week: "Pekan 18" },
  { league: "epl", home: "Leeds United", away: "Everton", waktu: "Sab, 2 Jan 2027 • 03:00 WIB", week: "Pekan 19" },
  { league: "epl", home: "Brighton", away: "Manchester United", waktu: "Sab, 2 Jan 2027 • 19:30 WIB", week: "Pekan 19" },
  { league: "epl", home: "Sunderland", away: "Hull City", waktu: "Sab, 2 Jan 2027 • 22:00 WIB", week: "Pekan 19" },
  { league: "epl", home: "Arsenal", away: "Ipswich Town", waktu: "Sab, 2 Jan 2027 • 22:00 WIB", week: "Pekan 19" },
  { league: "epl", home: "Liverpool", away: "Coventry City", waktu: "Sab, 2 Jan 2027 • 22:00 WIB", week: "Pekan 19" },
  { league: "epl", home: "Brentford", away: "Crystal Palace", waktu: "Sab, 2 Jan 2027 • 22:00 WIB", week: "Pekan 19" },
  { league: "epl", home: "Nottingham Forest", away: "Fulham", waktu: "Sab, 2 Jan 2027 • 22:00 WIB", week: "Pekan 19" },
  { league: "epl", home: "Bournemouth", away: "Aston Villa", waktu: "Min, 3 Jan 2027 • 00:30 WIB", week: "Pekan 19" },
  { league: "epl", home: "Chelsea", away: "Newcastle United", waktu: "Min, 3 Jan 2027 • 21:00 WIB", week: "Pekan 19" },
  { league: "epl", home: "Manchester City", away: "Tottenham Hotspur", waktu: "Min, 3 Jan 2027 • 23:30 WIB", week: "Pekan 19" },
  { league: "seriea", home: "Cagliari", away: "Genoa", waktu: "Sab, 2 Jan 2027 • 18:30 WIB", week: "Pekan 17" },
  { league: "seriea", home: "Torino", away: "Venezia", waktu: "Sab, 2 Jan 2027 • 21:00 WIB", week: "Pekan 17" },
  { league: "seriea", home: "Fiorentina", away: "S.S. Lazio", waktu: "Sab, 2 Jan 2027 • 21:00 WIB", week: "Pekan 17" },
  { league: "seriea", home: "AS Roma", away: "Frosinone", waktu: "Min, 3 Jan 2027 • 00:00 WIB", week: "Pekan 17" },
  { league: "seriea", home: "Monza", away: "AC Milan", waktu: "Min, 3 Jan 2027 • 02:45 WIB", week: "Pekan 17" },
  { league: "seriea", home: "Inter Milan", away: "Sassuolo", waktu: "Min, 3 Jan 2027 • 18:30 WIB", week: "Pekan 17" },
  { league: "seriea", home: "Como 1907", away: "Lecce", waktu: "Min, 3 Jan 2027 • 21:00 WIB", week: "Pekan 17" },
  { league: "seriea", home: "Udinese", away: "Atalanta", waktu: "Min, 3 Jan 2027 • 21:00 WIB", week: "Pekan 17" },
  { league: "seriea", home: "Parma", away: "Napoli", waktu: "Sen, 4 Jan 2027 • 00:00 WIB", week: "Pekan 17" },
  { league: "seriea", home: "Bologna", away: "Juventus", waktu: "Sen, 4 Jan 2027 • 02:45 WIB", week: "Pekan 17" },
  { league: "laliga", home: "Rayo Vallecano", away: "Atlético Madrid", waktu: "Sab, 2 Jan 2027 • 20:00 WIB", week: "Pekan 18" },
  { league: "laliga", home: "Levante UD", away: "Valencia CF", waktu: "Sab, 2 Jan 2027 • 22:15 WIB", week: "Pekan 18" },
  { league: "laliga", home: "Real Sociedad", away: "Osasuna", waktu: "Min, 3 Jan 2027 • 00:30 WIB", week: "Pekan 18" },
  { league: "laliga", home: "Espanyol", away: "FC Barcelona", waktu: "Min, 3 Jan 2027 • 03:00 WIB", week: "Pekan 18" },
  { league: "laliga", home: "Villarreal CF", away: "Sevilla FC", waktu: "Min, 3 Jan 2027 • 20:00 WIB", week: "Pekan 18" },
  { league: "laliga", home: "Real Madrid", away: "Getafe CF", waktu: "Min, 3 Jan 2027 • 22:15 WIB", week: "Pekan 18" },
  { league: "laliga", home: "Málaga CF", away: "Elche CF", waktu: "Sen, 4 Jan 2027 • 00:30 WIB", week: "Pekan 18" },
  { league: "laliga", home: "Racing Santander", away: "Athletic Bilbao", waktu: "Sen, 4 Jan 2027 • 00:30 WIB", week: "Pekan 18" },
  { league: "laliga", home: "Celta Vigo", away: "Deportivo A Coruña", waktu: "Sen, 4 Jan 2027 • 03:00 WIB", week: "Pekan 18" },
  { league: "laliga", home: "Real Betis", away: "Deportivo Alavés", waktu: "Sel, 5 Jan 2027 • 03:00 WIB", week: "Pekan 18" },
  { league: "ligue1", home: "Brest", away: "Marseille", waktu: "Sab, 2 Jan 2027 • 23:00 WIB", week: "Pekan 15" },
  { league: "ligue1", home: "Troyes", away: "Rennes", waktu: "Min, 3 Jan 2027 • 03:00 WIB", week: "Pekan 15" },
  { league: "ligue1", home: "FC Lorient", away: "Auxerre", waktu: "Min, 3 Jan 2027 • 03:00 WIB", week: "Pekan 15" },
  { league: "ligue1", home: "Toulouse", away: "Angers", waktu: "Min, 3 Jan 2027 • 03:00 WIB", week: "Pekan 15" },
  { league: "ligue1", home: "AS Monaco", away: "OGC Nice", waktu: "Min, 3 Jan 2027 • 03:00 WIB", week: "Pekan 15" },
  { league: "ligue1", home: "Le Mans", away: "Lyon", waktu: "Min, 3 Jan 2027 • 21:00 WIB", week: "Pekan 15" },
  { league: "ligue1", home: "Paris FC", away: "Le Havre", waktu: "Min, 3 Jan 2027 • 23:15 WIB", week: "Pekan 15" },
  { league: "ligue1", home: "LOSC Lille", away: "Strasbourg", waktu: "Min, 3 Jan 2027 • 23:15 WIB", week: "Pekan 15" },
  { league: "ligue1", home: "RC Lens", away: "PSG", waktu: "Sen, 4 Jan 2027 • 02:45 WIB", week: "Pekan 15" },
  { league: "liga2", home: "Semen Padang FC", away: "Persiku Kudus", waktu: "Jum, 8 Jan 2027 • 19:00 WIB", week: "Pekan 15" },
  { league: "liga2", home: "Persipura Jayapura", away: "De Red FC", waktu: "Sab, 9 Jan 2027 • 13:30 WIB", week: "Pekan 15" },
  { league: "liga2", home: "Persikad Depok", away: "PSIS Semarang", waktu: "Sab, 9 Jan 2027 • 15:30 WIB", week: "Pekan 15" },
  { league: "liga2", home: "Sumsel United FC", away: "PSGC Ciamis", waktu: "Sab, 9 Jan 2027 • 15:30 WIB", week: "Pekan 15" },
  { league: "liga2", home: "Kendal Tornado FC", away: "Persis Solo", waktu: "Sab, 9 Jan 2027 • 15:30 WIB", week: "Pekan 15" },
  { league: "liga2", home: "Persiba Balikpapan", away: "Deltras FC", waktu: "Sab, 9 Jan 2027 • 19:00 WIB", week: "Pekan 15" },
  { league: "liga2", home: "RANS Nusantara FC", away: "PSBS Biak", waktu: "Min, 10 Jan 2027 • 15:30 WIB", week: "Pekan 15" },
  { league: "liga2", home: "Persela Lamongan", away: "PS Barito Putera", waktu: "Min, 10 Jan 2027 • 15:30 WIB", week: "Pekan 15" },
  { league: "liga2", home: "Adhyaksa FC Bekasi", away: "Persiraja Banda Aceh", waktu: "Min, 10 Jan 2027 • 15:30 WIB", week: "Pekan 15" },
  { league: "liga2", home: "PSMS Medan", away: "PSPS Pekanbaru", waktu: "Min, 10 Jan 2027 • 19:00 WIB", week: "Pekan 15" },
  { league: "bundesliga", home: "Borussia Dortmund", away: "1. FSV Mainz 05", waktu: "Sab, 9 Jan 2027 • 02:30 WIB", week: "Pekan 15" },
  { league: "bundesliga", home: "TSG Hoffenheim", away: "SV Elversberg", waktu: "Sab, 9 Jan 2027 • 21:30 WIB", week: "Pekan 15" },
  { league: "bundesliga", home: "SC Paderborn 07", away: "RB Leipzig", waktu: "Sab, 9 Jan 2027 • 21:30 WIB", week: "Pekan 15" },
  { league: "bundesliga", home: "Eintracht Frankfurt", away: "FC Schalke 04", waktu: "Sab, 9 Jan 2027 • 21:30 WIB", week: "Pekan 15" },
  { league: "bundesliga", home: "1. FC Köln", away: "SC Freiburg", waktu: "Sab, 9 Jan 2027 • 21:30 WIB", week: "Pekan 15" },
  { league: "bundesliga", home: "VfB Stuttgart", away: "FC Augsburg", waktu: "Sab, 9 Jan 2027 • 21:30 WIB", week: "Pekan 15" },
  { league: "bundesliga", home: "Borussia Mönchengladbach", away: "Bayern München", waktu: "Min, 10 Jan 2027 • 00:30 WIB", week: "Pekan 15" },
  { league: "bundesliga", home: "Werder Bremen", away: "1. FC Union Berlin", waktu: "Min, 10 Jan 2027 • 21:30 WIB", week: "Pekan 15" },
  { league: "bundesliga", home: "Hamburger SV", away: "Bayer Leverkusen", waktu: "Min, 10 Jan 2027 • 23:30 WIB", week: "Pekan 15" },
  { league: "liga1", home: "Persib Bandung", away: "Borneo FC", waktu: "Kam, 14 Jan 2027 • 15:30 WIB", week: "Pekan 18" },
  { league: "liga1", home: "Persita Tangerang", away: "PSS Sleman", waktu: "Jum, 15 Jan 2027 • 15:30 WIB", week: "Pekan 18" },
  { league: "j1", home: "Kashima Antlers", away: "Mito HollyHock", waktu: "Sab, 13 Feb 2027 • 11:00 WIB", week: "Pekan 21" },
  { league: "j1", home: "Kyoto Sanga", away: "Yokohama F. Marinos", waktu: "Sab, 13 Feb 2027 • 11:00 WIB", week: "Pekan 21" },
  { league: "j1", home: "Cerezo Osaka", away: "Gamba Osaka", waktu: "Sab, 13 Feb 2027 • 11:45 WIB", week: "Pekan 21" },
  { league: "j1", home: "Nagoya Grampus", away: "FC Tokyo", waktu: "Sab, 13 Feb 2027 • 12:00 WIB", week: "Pekan 21" },
  { league: "j1", home: "Sanfrecce Hiroshima", away: "Fagiano Okayama", waktu: "Sab, 13 Feb 2027 • 12:00 WIB", week: "Pekan 21" },
  { league: "j1", home: "V-Varen Nagasaki", away: "Avispa Fukuoka", waktu: "Sab, 13 Feb 2027 • 12:00 WIB", week: "Pekan 21" },
  { league: "j1", home: "Vissel Kobe", away: "Kawasaki Frontale", waktu: "Sab, 13 Feb 2027 • 13:00 WIB", week: "Pekan 21" },
  { league: "j1", home: "Kashiwa Reysol", away: "Shimizu S-Pulse", waktu: "Sab, 13 Feb 2027 • 14:00 WIB", week: "Pekan 21" },
];

const FEATURED = [
  { league: "liga1", home: "Dewa United", away: "Persija Jakarta", tag: "Puncak Klasemen" },
  { league: "liga1", home: "Persib Bandung", away: "Bali United", tag: "Big Match" },
  { league: "epl", home: "Arsenal", away: "Manchester City", tag: "Title Race" },
  { league: "epl", home: "Liverpool", away: "Brighton", tag: "Top 4" },
  { league: "laliga", home: "FC Barcelona", away: "Real Madrid", tag: "El Clásico" },
  { league: "seriea", home: "S.S. Lazio", away: "Inter Milan", tag: "Scudetto Clash" },
  { league: "bundesliga", home: "Bayer Leverkusen", away: "Bayern München", tag: "Top Duel" },
  { league: "ligue1", home: "PSG", away: "Marseille", tag: "Le Classique" },
];

function ratingOf(t: Team, avg: number) {
  if (typeof t.gf === "number" && typeof t.ga === "number") {
    return { att: Math.max(0.45, t.gf / t.mp / avg), def: Math.max(0.42, t.ga / t.mp / avg) };
  }
  const xgf = t.xgf ?? 1.4;
  const xga = Math.max(0.65, xgf - t.gd / t.mp);
  return { att: Math.max(0.5, xgf / avg), def: Math.max(0.45, xga / avg) };
}

function fact(n: number) {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

function pmf(k: number, lam: number) {
  return (Math.pow(lam, k) * Math.exp(-lam)) / fact(k);
}

function tau(h: number, a: number, lh: number, la: number, rho = -0.06) {
  if (h === 0 && a === 0) return Math.max(0.05, 1 - lh * la * rho);
  if (h === 0 && a === 1) return Math.max(0.05, 1 + lh * rho);
  if (h === 1 && a === 0) return Math.max(0.05, 1 + la * rho);
  if (h === 1 && a === 1) return Math.max(0.05, 1 - rho);
  return 1;
}

function predict(lgKey: string, homeName: string, awayName: string, homeAdvOverride?: number, hForm = 1, aForm = 1) {
  const lg = LEAGUES[lgKey];
  const hTeam = lg.teams.find((x) => x.name === homeName) || lg.teams[0];
  const aTeam = lg.teams.find((x) => x.name === awayName) || lg.teams[1];
  const hr = ratingOf(hTeam, lg.avg);
  const ar = ratingOf(aTeam, lg.avg);
  const lh = Math.min(4.5, Math.max(0.25, hr.att * ar.def * lg.avg * (homeAdvOverride ?? lg.homeAdv) * hForm));
  const la = Math.min(4.5, Math.max(0.25, ar.att * hr.def * lg.avg * aForm));
  const matrix: number[][] = [];
  let sum = 0;
  for (let h = 0; h <= 6; h++) {
    matrix[h] = [];
    for (let a = 0; a <= 6; a++) {
      const p = pmf(h, lh) * pmf(a, la) * tau(h, a, lh, la);
      matrix[h][a] = p;
      sum += p;
    }
  }
  let pH = 0, pD = 0, pA = 0, pO25 = 0, pBTTS = 0;
  const scores: { h: number; a: number; p: number }[] = [];
  for (let h = 0; h <= 6; h++) {
    for (let a = 0; a <= 6; a++) {
      const p = matrix[h][a] / sum;
      matrix[h][a] = p;
      if (h > a) pH += p;
      else if (h === a) pD += p;
      else pA += p;
      if (h + a >= 3) pO25 += p;
      if (h >= 1 && a >= 1) pBTTS += p;
      if (h <= 4 && a <= 4) scores.push({ h, a, p });
    }
  }
  scores.sort((x, y) => y.p - x.p);
  return { lh, la, pH, pD, pA, pO25, pBTTS, matrix, topScores: scores.slice(0, 5), maxP: scores[0]?.p || 0.1 };
}

const card: React.CSSProperties = {
  background: "linear-gradient(180deg, #111114 0%, #09090b 100%)",
  border: "1px solid rgba(148,163,184,0.16)",
  borderRadius: 16,
  padding: 16,
};

export default function HomePage() {
  const [leaguesData, setLeaguesData] = useState<Record<string, League>>(LEAGUES);
  const [upcomingFilter, setUpcomingFilter] = useState<string>("all");
  useEffect(() => {
    fetch("/api/standings")
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d.standings) {
          setLeaguesData((prev) => {
            const next = { ...prev };
            for (const [slug, rows] of Object.entries(d.standings)) {
              if (next[slug] && Array.isArray(rows) && rows.length > 0) {
                next[slug] = { ...next[slug], teams: rows as Team[] };
              }
            }
            return next;
          });
        }
      })
      .catch(() => {});
  }, []);

  const [liveFixtures, setLiveFixtures] = useState<typeof UPCOMING | null>(null);
  useEffect(() => {
    const matchTeam = (slug: string, raw: string) => {
      const teams = leaguesData[slug]?.teams ?? [];
      const rl = raw.toLowerCase();
      return (
        teams.find((t) => t.name.toLowerCase() === rl)?.name ??
        teams.find((t) => t.name.toLowerCase().includes(rl) || rl.includes(t.name.toLowerCase()))?.name ??
        raw
      );
    };
    fetch("/api/live")
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && Array.isArray(d.fixtures) && d.fixtures.length > 0) {
          const euro = d.fixtures.map((f: { league: string; home: string; away: string; homeLogo?: string; awayLogo?: string; waktu: string; week: string }) => ({
            league: f.league,
            home: matchTeam(f.league, f.home),
            away: matchTeam(f.league, f.away),
            homeLogo: f.homeLogo,
            awayLogo: f.awayLogo,
            waktu: f.waktu,
            week: f.week,
          }));
          const nonEuro = UPCOMING.filter(
            (u) => !["epl", "laliga", "seriea", "bundesliga", "ligue1"].includes(u.league)
          );
          setLiveFixtures([...euro, ...nonEuro]);
        }
      })
      .catch(() => {});
  }, []);

  const [tab, setTab] = useState<"prediksi" | "jadwal" | "simulator" | "klasemen">("prediksi");
  const [filterLg, setFilterLg] = useState<string>("all");
  const [stLg, setStLg] = useState<string>("liga1");
  const [simLg, setSimLg] = useState<string>("liga1");
  const [simHome, setSimHome] = useState<string>("Dewa United");
  const [simAway, setSimAway] = useState<string>("Persija Jakarta");
  const [homeAdv, setHomeAdv] = useState<number>(1.24);
  const [hForm, setHForm] = useState<number>(1.0);
  const [aForm, setAForm] = useState<number>(1.0);

  const simPred = useMemo(
    () => predict(simLg, simHome, simAway, homeAdv, hForm, aForm),
    [simLg, simHome, simAway, homeAdv, hForm, aForm]
  );

  function openSim(lgKey: string, home: string, away: string) {
    setSimLg(lgKey);
    setSimHome(home);
    setSimAway(away);
    setHomeAdv(leaguesData[lgKey].homeAdv);
    setHForm(1);
    setAForm(1);
    setTab("simulator");
  }

  const pillBtn = (active: boolean): React.CSSProperties => ({
    padding: "6px 12px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: active ? 700 : 500,
    border: active ? "1px solid #22c55e" : "1px solid #27272a",
    background: active ? "#22c55e" : "#111114",
    color: active ? "#052e16" : "#cbd5e1",
    cursor: "pointer",
    whiteSpace: "nowrap",
  });

  const navBtn = (active: boolean): React.CSSProperties => ({
    padding: "10px 14px",
    background: "transparent",
    border: "none",
    borderBottom: active ? "2px solid #22c55e" : "2px solid transparent",
    color: active ? "#22c55e" : "#94a3b8",
    fontWeight: active ? 700 : 500,
    fontSize: 13,
    cursor: "pointer",
    whiteSpace: "nowrap",
  });

  return (
    <div style={{ minHeight: "100vh", background: "#0b0f19", color: "#e5e7eb", fontFamily: "Inter, system-ui, sans-serif" }}>
      <header style={{ position: "sticky", top: 0, zIndex: 20, background: "rgba(11,15,25,0.95)", borderBottom: "1px solid #27272a", backdropFilter: "blur(8px)" }}>
        <div style={{ maxWidth: 1080, margin: "0 auto", padding: "12px 16px 0" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 8 }}>
            <div>
              <div style={{ fontSize: 19, fontWeight: 800, color: "#fff" }}>
                DITTT VISION <span style={{ fontSize: 11, fontWeight: 700, color: "#22c55e", background: "rgba(16,185,129,0.14)", padding: "2px 8px", borderRadius: 999, marginLeft: 6 }}>2026/27</span>
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>Eropa &amp; Liga 1</div>
            </div>
          </div>
          <nav style={{ display: "flex", gap: 4, overflowX: "auto" }}>
            <button style={navBtn(tab === "prediksi")} onClick={() => setTab("prediksi")}>Prediksi Laga</button>
            <button style={navBtn(tab === "jadwal")} onClick={() => setTab("jadwal")}>Jadwal Mendatang (WIB)</button>
            <button style={navBtn(tab === "simulator")} onClick={() => setTab("simulator")}>Simulator Skor</button>
            <button style={navBtn(tab === "klasemen")} onClick={() => setTab("klasemen")}>Klasemen &amp; Rating</button>
          </nav>
        </div>
      </header>

      <main style={{ maxWidth: 1080, margin: "0 auto", padding: "20px 16px 48px" }}>
        {tab === "prediksi" && (
          <div>
            <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 14 }}>
              <button style={pillBtn(filterLg === "all")} onClick={() => setFilterLg("all")}>Semua Liga</button>
              {Object.entries(leaguesData).map(([k, v]) => (
                <button key={k} style={pillBtn(filterLg === k)} onClick={() => setFilterLg(k)}>{v.flag} {v.short}</button>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 14 }}>
              {FEATURED.filter((f) => filterLg === "all" || f.league === filterLg).map((f) => {
                const p = predict(f.league, f.home, f.away);
                const lg = leaguesData[f.league];
                const top = p.topScores[0];
                return (
                  <div key={f.home + f.away} style={{ ...card, cursor: "pointer" }} onClick={() => openSim(f.league, f.home, f.away)}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 10 }}>
                      <span style={{ color: "#cbd5e1", fontWeight: 600 }}>{lg.flag} {lg.name}</span>
                      <span style={{ color: "#6ee7b7", background: "#064e3b", padding: "2px 8px", borderRadius: 999, fontWeight: 700 }}>{f.tag}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 12 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, color: "#fff", fontSize: 14 }}>{f.home}</div>
                        <div style={{ fontSize: 11, color: "#22c55e" }}>xG {p.lh.toFixed(2)}</div>
                      </div>
                      <div style={{ background: "#111114", border: "1px solid #27272a", borderRadius: 10, padding: "4px 10px", textAlign: "center" }}>
                        <div style={{ fontSize: 9, color: "#64748b" }}>TOP SKOR</div>
                        <div style={{ fontWeight: 800, color: "#fff", fontSize: 14 }}>{top.h} - {top.a}</div>
                      </div>
                      <div style={{ flex: 1, textAlign: "right" }}>
                        <div style={{ fontWeight: 700, color: "#fff", fontSize: 14 }}>{f.away}</div>
                        <div style={{ fontSize: 11, color: "#818cf8" }}>xG {p.la.toFixed(2)}</div>
                      </div>
                    </div>
                    <div style={{ height: 8, borderRadius: 999, overflow: "hidden", display: "flex", background: "#27272a", marginBottom: 6 }}>
                      <div style={{ width: `${(p.pH * 100).toFixed(0)}%`, background: "#22c55e" }} />
                      <div style={{ width: `${(p.pD * 100).toFixed(0)}%`, background: "#f59e0b" }} />
                      <div style={{ width: `${(p.pA * 100).toFixed(0)}%`, background: "#6366f1" }} />
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 700 }}>
                      <span style={{ color: "#34d399" }}>1: {(p.pH * 100).toFixed(0)}%</span>
                      <span style={{ color: "#fbbf24" }}>X: {(p.pD * 100).toFixed(0)}%</span>
                      <span style={{ color: "#818cf8" }}>2: {(p.pA * 100).toFixed(0)}%</span>
                    </div>
                    <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid #27272a", fontSize: 11, color: "#94a3b8", display: "flex", justifyContent: "space-between" }}>
                      <span>O2.5: {(p.pO25 * 100).toFixed(0)}% • BTTS: {(p.pBTTS * 100).toFixed(0)}%</span>
                      <span style={{ color: "#22c55e", fontWeight: 600 }}>Simulasi →</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === "jadwal" && (
          <div style={{ display: "grid", gap: 12 }}>
            <div style={{ ...card, background: "#111114" }}>
              <div style={{ fontWeight: 700, fontSize: 15, color: "#fff" }}>Jadwal Pertandingan Selanjutnya (WIB / UTC+7)</div>
              <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>Klik pertandingan mana pun untuk membuka Simulator Skor Poisson.</div>
            </div>
            <div style={{ display: "flex", gap: 8, overflowX: "auto", flexWrap: "nowrap", padding: "2px 0 12px", marginBottom: 4, WebkitOverflowScrolling: "touch" }}>
          {[
            { id: "all", label: "Semua" },
            ...Object.entries(leaguesData).map(([id, lg]) => ({ id, label: lg.short })),
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => setUpcomingFilter(opt.id)}
              style={{
                flexShrink: 0,
                whiteSpace: "nowrap",
                padding: "7px 14px",
                borderRadius: 999,
                fontSize: 12,
                fontWeight: upcomingFilter === opt.id ? 600 : 500,
                background: upcomingFilter === opt.id ? "#f4f4f5" : "#141417",
                color: upcomingFilter === opt.id ? "#09090b" : "#a1a1aa",
                border: upcomingFilter === opt.id ? "1px solid #f4f4f5" : "1px solid #27272a",
                cursor: "pointer",
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {(liveFixtures ?? UPCOMING).filter((u) => upcomingFilter === "all" || u.league === upcomingFilter).map((m) => {
              const lg = leaguesData[m.league];
              const p = predict(m.league, m.home, m.away);
              const top = p.topScores[0];
              return (
                <div key={m.home + m.waktu} style={{ ...card, cursor: "pointer", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }} onClick={() => openSim(m.league, m.home, m.away)}>
                  <div style={{ minWidth: 190 }}>
                    <div style={{ fontSize: 11, color: "#22c55e", fontWeight: 700 }}>{m.waktu}</div>
                    <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>{lg.flag} {lg.name} • {m.week}</div>
                  </div>
                  <div style={{ flex: 1, minWidth: 200, fontWeight: 700, fontSize: 14, color: "#fff" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}><TeamBadge name={m.home} logo={(m as { homeLogo?: string }).homeLogo} size={18} />{m.home} <span style={{ color: "#64748b", fontWeight: 500 }}>vs</span> <TeamBadge name={m.away} logo={(m as { awayLogo?: string }).awayLogo} size={18} />{m.away}</span>
                    <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 400, marginTop: 2 }}>
                      1: {(p.pH * 100).toFixed(0)}% • X: {(p.pD * 100).toFixed(0)}% • 2: {(p.pA * 100).toFixed(0)}%
                    </div>
                  </div>
                  <div style={{ background: "#111114", border: "1px solid #27272a", borderRadius: 10, padding: "6px 12px", textAlign: "center" }}>
                    <div style={{ fontSize: 9, color: "#64748b" }}>PREDIKSI</div>
                    <div style={{ fontWeight: 800, color: "#22c55e", fontSize: 14 }}>{top.h} - {top.a}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === "simulator" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
            <div style={card}>
              <h2 style={{ margin: "0 0 12px", fontSize: 16, color: "#fff" }}>Parameter Simulasi</h2>
              <label style={{ fontSize: 11, color: "#94a3b8" }}>Liga</label>
              <select
                value={simLg}
                onChange={(e) => {
                  const k = e.target.value;
                  setSimLg(k);
                  setSimHome(leaguesData[k].teams[0].name);
                  setSimAway(leaguesData[k].teams[1].name);
                  setHomeAdv(leaguesData[k].homeAdv);
                }}
                style={{ width: "100%", padding: 10, margin: "4px 0 12px", borderRadius: 10, background: "#111114", color: "#fff", border: "1px solid #27272a" }}
              >
                {Object.entries(leaguesData).map(([k, v]) => (
                  <option key={k} value={k}>{v.flag} {v.name}</option>
                ))}
              </select>

              <label style={{ fontSize: 11, color: "#34d399", fontWeight: 700 }}>Tim Kandang</label>
              <select value={simHome} onChange={(e) => setSimHome(e.target.value)} style={{ width: "100%", padding: 10, margin: "4px 0 12px", borderRadius: 10, background: "#111114", color: "#fff", border: "1px solid #27272a" }}>
                {leaguesData[simLg].teams.map((t) => <option key={t.name} value={t.name}>{t.pos}. {t.name}</option>)}
              </select>

              <label style={{ fontSize: 11, color: "#818cf8", fontWeight: 700 }}>Tim Tandang</label>
              <select value={simAway} onChange={(e) => setSimAway(e.target.value)} style={{ width: "100%", padding: 10, margin: "4px 0 14px", borderRadius: 10, background: "#111114", color: "#fff", border: "1px solid #27272a" }}>
                {leaguesData[simLg].teams.map((t) => <option key={t.name} value={t.name}>{t.pos}. {t.name}</option>)}
              </select>

              <div style={{ fontSize: 12, marginBottom: 4, display: "flex", justifyContent: "space-between" }}>
                <span>Keuntungan Kandang</span><strong style={{ color: "#22c55e" }}>{homeAdv.toFixed(2)}x</strong>
              </div>
              <input type="range" min={1} max={1.45} step={0.01} value={homeAdv} onChange={(e) => setHomeAdv(parseFloat(e.target.value))} style={{ width: "100%", marginBottom: 12, accentColor: "#22c55e" }} />

              <div style={{ fontSize: 12, marginBottom: 4, display: "flex", justifyContent: "space-between" }}>
                <span>Form Kandang</span><strong style={{ color: "#22c55e" }}>{hForm.toFixed(2)}x</strong>
              </div>
              <input type="range" min={0.75} max={1.25} step={0.01} value={hForm} onChange={(e) => setHForm(parseFloat(e.target.value))} style={{ width: "100%", marginBottom: 12, accentColor: "#22c55e" }} />

              <div style={{ fontSize: 12, marginBottom: 4, display: "flex", justifyContent: "space-between" }}>
                <span>Form Tandang</span><strong style={{ color: "#818cf8" }}>{aForm.toFixed(2)}x</strong>
              </div>
              <input type="range" min={0.75} max={1.25} step={0.01} value={aForm} onChange={(e) => setAForm(parseFloat(e.target.value))} style={{ width: "100%", accentColor: "#6366f1" }} />
            </div>

            <div style={card}>
              <div style={{ fontSize: 11, color: "#22c55e", fontWeight: 700 }}>{leaguesData[simLg].flag} {leaguesData[simLg].name}</div>
              <h2 style={{ margin: "2px 0 8px", fontSize: 20, color: "#fff" }}>{simHome} vs {simAway}</h2>
              <div style={{ fontSize: 13, color: "#cbd5e1", marginBottom: 14 }}>
                xG: <strong style={{ color: "#34d399" }}>{simPred.lh.toFixed(2)}</strong> — <strong style={{ color: "#818cf8" }}>{simPred.la.toFixed(2)}</strong>
                {" • "}O2.5: <strong>{(simPred.pO25 * 100).toFixed(1)}%</strong>
                {" • "}BTTS: <strong>{(simPred.pBTTS * 100).toFixed(1)}%</strong>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 16 }}>
                <div style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.3)", borderRadius: 12, padding: 10, textAlign: "center" }}>
                  <div style={{ fontSize: 11, color: "#6ee7b7" }}>Kandang (1)</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: "#22c55e" }}>{(simPred.pH * 100).toFixed(1)}%</div>
                </div>
                <div style={{ background: "rgba(245,158,11,0.12)", border: "1px solid rgba(245,158,11,0.3)", borderRadius: 12, padding: 10, textAlign: "center" }}>
                  <div style={{ fontSize: 11, color: "#fcd34d" }}>Seri (X)</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: "#f59e0b" }}>{(simPred.pD * 100).toFixed(1)}%</div>
                </div>
                <div style={{ background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 12, padding: 10, textAlign: "center" }}>
                  <div style={{ fontSize: 11, color: "#a5b4fc" }}>Tandang (2)</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: "#6366f1" }}>{(simPred.pA * 100).toFixed(1)}%</div>
                </div>
              </div>

              <div style={{ fontSize: 12, fontWeight: 700, color: "#cbd5e1", marginBottom: 8 }}>Heatmap Probabilitas Skor (0–4 Gol)</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 4, fontSize: 11, textAlign: "center" }}>
                <div style={{ color: "#64748b", padding: 4 }}>H\A</div>
                {[0, 1, 2, 3, 4].map((a) => <div key={a} style={{ color: "#a5b4fc", fontWeight: 700, padding: 4 }}>{a}</div>)}
                {[0, 1, 2, 3, 4].map((h) => (
                  <React.Fragment key={h}>
                    <div style={{ color: "#6ee7b7", fontWeight: 700, padding: 4 }}>{h}</div>
                    {[0, 1, 2, 3, 4].map((a) => {
                      const p = simPred.matrix[h][a];
                      const alpha = Math.min(0.92, Math.max(0.08, p / simPred.maxP));
                      const bg = h > a ? `rgba(16,185,129,${alpha})` : h === a ? `rgba(245,158,11,${alpha})` : `rgba(99,102,241,${alpha})`;
                      return (
                        <div key={a} style={{ background: bg, color: alpha > 0.5 ? "#052e16" : "#e5e7eb", fontWeight: alpha > 0.5 ? 800 : 500, padding: "8px 2px", borderRadius: 6 }}>
                          {(p * 100).toFixed(1)}%
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "klasemen" && (
          <div>
            <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 14 }}>
              {Object.entries(leaguesData).map(([k, v]) => (
                <button key={k} style={pillBtn(stLg === k)} onClick={() => setStLg(k)}>{v.flag} {v.short}</button>
              ))}
            </div>
            <div style={{ ...card, overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ color: "#94a3b8", textAlign: "left", borderBottom: "1px solid #27272a", fontSize: 11 }}>
                    <th style={{ padding: "8px 6px" }}>#</th>
                    <th style={{ padding: "8px 6px" }}>Klub</th>
                    <th style={{ padding: "8px 6px", textAlign: "center" }}>Main</th>
                    <th style={{ padding: "8px 6px", textAlign: "center" }}>SG</th>
                    <th style={{ padding: "8px 6px", textAlign: "center" }}>Poin</th>
                    <th style={{ padding: "8px 6px", textAlign: "center" }}>Att</th>
                    <th style={{ padding: "8px 6px", textAlign: "center" }}>Def</th>
                  </tr>
                </thead>
                <tbody>
                  {leaguesData[stLg].teams.map((t) => {
                    const r = ratingOf(t, leaguesData[stLg].avg);
                    return (
                      <tr key={t.name} style={{ borderBottom: "1px solid rgba(30,41,59,0.7)" }}>
                        <td style={{ padding: "10px 6px", color: "#94a3b8", fontWeight: 700 }}>{t.pos}</td>
                        <td style={{ padding: "10px 6px", color: "#fff", fontWeight: 600 }}>{t.name}</td>
                        <td style={{ padding: "10px 6px", textAlign: "center" }}>{t.mp}</td>
                        <td style={{ padding: "10px 6px", textAlign: "center", color: t.gd >= 0 ? "#34d399" : "#fb7185" }}>{t.gd > 0 ? `+${t.gd}` : t.gd}</td>
                        <td style={{ padding: "10px 6px", textAlign: "center", fontWeight: 800, color: "#fff" }}>{t.pts}</td>
                        <td style={{ padding: "10px 6px", textAlign: "center", color: r.att >= 1.2 ? "#34d399" : "#cbd5e1" }}>{r.att.toFixed(2)}</td>
                        <td style={{ padding: "10px 6px", textAlign: "center", color: r.def <= 0.85 ? "#34d399" : "#cbd5e1" }}>{r.def.toFixed(2)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
            <LiveApiFootballCard />
      <ExtrasPanel />
    </main>
    </div>
  );
}