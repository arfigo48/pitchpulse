"use client";
import ExtrasPanel from "./ExtrasPanel";
import TeamBadge from "./TeamBadge";
import { useEffect } from "react";

import React, { useMemo, useState } from "react";
import LiveApiFootballCard from "./LiveApiFootballCard";
import DataVisualization from "../components/DataVisualization";
import { searchWithAI } from "../lib/api";
import AiAnalysisCard from "./AiAnalysisCard";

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
  background: "var(--surface, #171b17)",
  border: "1px solid var(--line, #303830)",
  borderRadius: 10,
  padding: 18,
  transition: "border-color 180ms ease, background 180ms ease",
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

  const [tab, setTab] = useState<"prediksi" | "jadwal" | "simulator" | "klasemen" | "intel" | "team" | "visual" | "ai">("prediksi");

  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  async function handleAISearch() {
    if (aiQuestion.trim().length < 3 || aiLoading) return;

    setAiLoading(true);
    setAiError("");
    setAiAnswer("");

    try {
      const result = await searchWithAI(aiQuestion.trim());
      setAiAnswer(result.answer);
    } catch (error) {
      setAiError(
        error instanceof Error ? error.message : "Terjadi kesalahan."
      );
    } finally {
      setAiLoading(false);
    }
  }

  const [filterLg, setFilterLg] = useState<string>("all");
  const [stLg, setStLg] = useState<string>("liga1");
  const [simLg, setSimLg] = useState<string>("liga1");
  const [simHome, setSimHome] = useState<string>("Dewa United");
  const [simAway, setSimAway] = useState<string>("Persija Jakarta");
  const [homeAdv, setHomeAdv] = useState<number>(1.24);
  const [hForm, setHForm] = useState<number>(1.0);
  const [aForm, setAForm] = useState<number>(1.0);
  const [teamProfile, setTeamProfile] = useState({
    league: "liga1",
    team: "Persija Jakarta",
  });

  const [intelMatch, setIntelMatch] = useState({
    league: "liga1",
    home: "Dewa United",
    away: "Persija Jakarta",
  });

  const selectedProfileTeam =
    leaguesData[teamProfile.league]?.teams.find(
      (team) => team.name === teamProfile.team
    );

  const selectedProfileRating = selectedProfileTeam
    ? ratingOf(selectedProfileTeam, leaguesData[teamProfile.league].avg)
    : null;

  const intelPred = useMemo(
    () => predict(intelMatch.league, intelMatch.home, intelMatch.away),
    [intelMatch]
  );

  function openIntel(lgKey: string, home: string, away: string) {
    setIntelMatch({ league: lgKey, home, away });
    setTab("intel");
  }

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
    padding: "7px 13px",
    borderRadius: 7,
    fontSize: 12,
    fontWeight: active ? 700 : 500,
    border: active ? "1px solid var(--accent, #c6e66b)" : "1px solid var(--line, #303830)",
    background: active ? "var(--surface-raised, #1d231d)" : "transparent",
    color: active ? "var(--accent, #c6e66b)" : "var(--muted, #969e94)",
    cursor: "pointer",
    whiteSpace: "nowrap",
  });

  const navBtn = (active: boolean): React.CSSProperties => ({
    padding: "15px 19px",
    background: "transparent",
    border: "none",
    color: active ? "var(--text)" : "var(--muted)",
    fontWeight: active ? 800 : 600,
    fontSize: 12,
    cursor: "pointer",
    whiteSpace: "nowrap",
  });

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <div className="brand-row">
            <div className="brand-mark">DV<span>.</span></div>
            <div className="brand-copy">
              <div className="brand-title">DITTT VISION</div>
              <div className="brand-subtitle">INDEPENDENT FOOTBALL ANALYSIS <span>·</span> 2026/27</div>
            </div>
          </div>
          <nav className="main-nav" aria-label="Navigasi utama">
            <button className={tab === "prediksi" ? "active" : ""} onClick={() => setTab("prediksi")}>Prediksi Laga <span>01</span></button>
            <button className={tab === "jadwal" ? "active" : ""} onClick={() => setTab("jadwal")}>Jadwal <span>02</span></button>
            <button className={tab === "simulator" ? "active" : ""} onClick={() => setTab("simulator")}>Simulator <span>03</span></button>
            <button className={tab === "klasemen" ? "active" : ""} onClick={() => setTab("klasemen")}>Klasemen <span>04</span></button>
            <button className={tab === "intel" ? "active" : ""} onClick={() => setTab("intel")}>Match Intelligence <span>05</span></button>
            <button className={tab === "team" ? "active" : ""} onClick={() => setTab("team")}>Team Profile <span>06</span></button>
            <button className={tab === "visual" ? "active" : ""} onClick={() => setTab("visual")}>Data Visualization <span>07</span></button>
            <button className={tab === "ai" ? "active" : ""} onClick={() => setTab("ai")}>DITTT AI Search <span>08</span></button>
          </nav>
        </div>
      </header>

      <main className="main-content">
        <section className="editorial-hero">
          <div className="hero-copy">
            <div className="hero-eyebrow">DITTT VISION / FOOTBALL INTELLIGENCE</div>
            <h1>Sepak bola,<br /><span>dibaca lewat data.</span></h1>
            <p>Analisis pertandingan dan probabilitas hasil berdasarkan pemodelan statistik.</p>
          </div>
          <div className="hero-index">
            <span>EDISI</span>
            <strong>01<span>/</span>26</strong>
            <span>DATA • MATCH • ANALYSIS</span>
          </div>
        </section>

        {tab === "prediksi" && (
          <section className="predictions-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">MATCH CENTRE / 01</span>
                <h2>Analisis pertandingan</h2>
              </div>
              <span className="section-count">{FEATURED.filter((f) => filterLg === "all" || f.league === filterLg).length} PERTANDINGAN</span>
            </div>

            <div className="league-filter">
              <button className={filterLg === "all" ? "selected" : ""} onClick={() => setFilterLg("all")}>Semua liga</button>
              {Object.entries(leaguesData).map(([k, v]) => (
                <button key={k} className={filterLg === k ? "selected" : ""} onClick={() => setFilterLg(k)}>{v.flag} {v.short}</button>
              ))}
            </div>

            <div className="prediction-list">
              {FEATURED.filter((f) => filterLg === "all" || f.league === filterLg).map((f, index) => {
                const p = predict(f.league, f.home, f.away);
                const lg = leaguesData[f.league];
                const top = p.topScores[0];
                return (
                  <article
                    key={f.home + f.away}
                    className="prediction-row"
                    onClick={() => openIntel(f.league, f.home, f.away)}
                  >
                    <div className="prediction-number">{String(index + 1).padStart(2, "0")}</div>

                    <div className="prediction-match">
                      <div className="prediction-league">{lg.flag} {lg.name} <span>/</span> {f.tag}</div>
                      <div className="prediction-teams">
                        <strong>{f.home}</strong>
                        <span className="prediction-versus">VS</span>
                        <strong>{f.away}</strong>
                      </div>
                      <div className="prediction-xg">
                        <span>xG {p.lh.toFixed(2)}</span>
                        <span className="prediction-xg-divider">—</span>
                        <span>xG {p.la.toFixed(2)}</span>
                      </div>
                    </div>

                    <div className="prediction-score">
                      <span>SKOR TERATAS</span>
                      <strong>{top.h} – {top.a}</strong>
                    </div>

                    <div className="prediction-probability">
                      <div className="probability-label">PROBABILITAS HASIL</div>
                      <div className="probability-values">
                        <span>1 <strong>{(p.pH * 100).toFixed(0)}%</strong></span>
                        <span>X <strong>{(p.pD * 100).toFixed(0)}%</strong></span>
                        <span>2 <strong>{(p.pA * 100).toFixed(0)}%</strong></span>
                      </div>
                      <div className="probability-track">
                        <span style={{ width: `${p.pH * 100}%` }} />
                        <span style={{ width: `${p.pD * 100}%` }} />
                        <span style={{ width: `${p.pA * 100}%` }} />
                      </div>
                      <div className="prediction-extra">
                        O2.5 {(p.pO25 * 100).toFixed(0)}% <span>·</span> BTTS {(p.pBTTS * 100).toFixed(0)}%
                      </div>
                    </div>

                    <div className="prediction-open">ANALISIS <span>↗</span></div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {tab === "jadwal" && (
          <section className="fixtures-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">FIXTURES / 02</span>
                <h2>Jadwal pertandingan</h2>
                <p className="fixtures-description">Agenda pertandingan mendatang · Waktu Indonesia Barat (UTC+7)</p>
              </div>
              <span className="section-count">{(liveFixtures ?? UPCOMING).filter((u) => upcomingFilter === "all" || u.league === upcomingFilter).length} PERTANDINGAN</span>
            </div>

            <div className="league-filter">
              {[
                { id: "all", label: "Semua liga" },
                ...Object.entries(leaguesData).map(([id, lg]) => ({ id, label: lg.short })),
              ].map((opt) => (
                <button
                  key={opt.id}
                  className={upcomingFilter === opt.id ? "selected" : ""}
                  onClick={() => setUpcomingFilter(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="fixtures-table">
              <div className="fixtures-table-head">
                <span>WAKTU / KOMPETISI</span>
                <span>PERTANDINGAN</span>
                <span>PROBABILITAS 1X2</span>
                <span>ESTIMASI SKOR</span>
              </div>

              {(liveFixtures ?? UPCOMING)
                .filter((u) => upcomingFilter === "all" || u.league === upcomingFilter)
                .map((m) => {
                  const lg = leaguesData[m.league];
                  const p = predict(m.league, m.home, m.away);
                  const top = p.topScores[0];

                  return (
                    <article
                      key={m.home + m.waktu}
                      className="fixture-row"
                      onClick={() => openIntel(m.league, m.home, m.away)}
                    >
                      <div className="fixture-time">
                        <strong>{m.waktu}</strong>
                        <span>{lg.flag} {lg.short} · {m.week}</span>
                      </div>

                      <div className="fixture-teams">
                        <div><TeamBadge name={m.home} logo={(m as { homeLogo?: string }).homeLogo} size={20} /><strong>{m.home}</strong></div>
                        <div><TeamBadge name={m.away} logo={(m as { awayLogo?: string }).awayLogo} size={20} /><strong>{m.away}</strong></div>
                      </div>

                      <div className="fixture-probability">
                        <div><span>1</span><strong>{(p.pH * 100).toFixed(0)}%</strong></div>
                        <div><span>X</span><strong>{(p.pD * 100).toFixed(0)}%</strong></div>
                        <div><span>2</span><strong>{(p.pA * 100).toFixed(0)}%</strong></div>
                      </div>

                      <div className="fixture-score">
                        <strong>{top.h} – {top.a}</strong>
                        <span>BUKA ANALISIS ↗</span>
                      </div>
                    </article>
                  );
                })}
            </div>
          </section>
        )}

        {tab === "simulator" && (
          <section className="analysis-workspace">
            <div className="section-heading">
              <div>
                <span className="section-kicker">MODEL LAB / 03</span>
                <h2>Simulator pertandingan</h2>
                <p className="fixtures-description">Atur parameter dan amati perubahan probabilitas hasil.</p>
              </div>
            </div>

            <div className="simulator-layout">
              <section className="simulator-panel configuration-panel">
                <div className="panel-heading">
                  <span>01 / CONFIGURATION</span>
                  <h3>Parameter pertandingan</h3>
                </div>

                <label className="control-label">Kompetisi</label>
                <select
                  value={simLg}
                  onChange={(e) => {
                    const k = e.target.value;
                    setSimLg(k);
                    setSimHome(leaguesData[k].teams[0].name);
                    setSimAway(leaguesData[k].teams[1].name);
                    setHomeAdv(leaguesData[k].homeAdv);
                  }}
                >
                  {Object.entries(leaguesData).map(([k, v]) => (
                    <option key={k} value={k}>{v.flag} {v.name}</option>
                  ))}
                </select>

                <div className="team-selection">
                  <div>
                    <label className="control-label">Tim kandang</label>
                    <select value={simHome} onChange={(e) => setSimHome(e.target.value)}>
                      {leaguesData[simLg].teams.map((t) => (
                        <option key={t.name} value={t.name}>{t.pos}. {t.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="control-label">Tim tandang</label>
                    <select value={simAway} onChange={(e) => setSimAway(e.target.value)}>
                      {leaguesData[simLg].teams.map((t) => (
                        <option key={t.name} value={t.name}>{t.pos}. {t.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="parameter-divider" />
                <div className="panel-heading">
                  <span>02 / MODEL INPUT</span>
                  <h3>Penyesuaian model</h3>
                </div>

                <div className="range-control">
                  <div><label>Keuntungan kandang</label><strong>{homeAdv.toFixed(2)}x</strong></div>
                  <input type="range" min={1} max={1.45} step={0.01} value={homeAdv} onChange={(e) => setHomeAdv(parseFloat(e.target.value))} />
                  <small>Pengaruh faktor bermain di kandang.</small>
                </div>

                <div className="range-control">
                  <div><label>Form tim kandang</label><strong>{hForm.toFixed(2)}x</strong></div>
                  <input type="range" min={0.75} max={1.25} step={0.01} value={hForm} onChange={(e) => setHForm(parseFloat(e.target.value))} />
                  <small>Penyesuaian performa tim kandang.</small>
                </div>

                <div className="range-control">
                  <div><label>Form tim tandang</label><strong>{aForm.toFixed(2)}x</strong></div>
                  <input type="range" min={0.75} max={1.25} step={0.01} value={aForm} onChange={(e) => setAForm(parseFloat(e.target.value))} />
                  <small>Penyesuaian performa tim tandang.</small>
                </div>
              </section>

              <section className="simulator-panel simulator-result analysis-panel">
                <div className="panel-heading">
                  <span>03 / MODEL OUTPUT</span>
                  <h3>Hasil analisis</h3>
                </div>

                <div className="analysis-match">
                  <span>{leaguesData[simLg].flag} {leaguesData[simLg].name}</span>
                  <div className="analysis-team-names">
                    <strong>{simHome}</strong>
                    <span>VS</span>
                    <strong>{simAway}</strong>
                  </div>
                  <div className="analysis-xg">
                    EXPECTED GOALS
                    <strong>{simPred.lh.toFixed(2)} <span>—</span> {simPred.la.toFixed(2)}</strong>
                  </div>
                </div>

                <div className="analysis-metrics">
                  <div><span>OVER 2.5</span><strong>{(simPred.pO25 * 100).toFixed(1)}%</strong></div>
                  <div><span>BOTH TEAMS TO SCORE</span><strong>{(simPred.pBTTS * 100).toFixed(1)}%</strong></div>
                </div>

                <div className="outcome-section">
                  <div className="panel-subheading">PROBABILITAS HASIL</div>
                  <div className="outcome-row">
                    <div><span>1 / KANDANG</span><strong>{(simPred.pH * 100).toFixed(1)}%</strong></div>
                    <div><span>X / SERI</span><strong>{(simPred.pD * 100).toFixed(1)}%</strong></div>
                    <div><span>2 / TANDANG</span><strong>{(simPred.pA * 100).toFixed(1)}%</strong></div>
                  </div>
                  <div className="outcome-track">
                    <span style={{ width: `${simPred.pH * 100}%` }} />
                    <span style={{ width: `${simPred.pD * 100}%` }} />
                    <span style={{ width: `${simPred.pA * 100}%` }} />
                  </div>
                </div>

                <div className="heatmap-section">
                  <div className="panel-subheading">DISTRIBUSI PROBABILITAS SKOR</div>
                  <p>Estimasi probabilitas untuk kombinasi skor 0–4 gol.</p>
                  <div className="heatmap-grid">
                    <div className="heatmap-axis">H/A</div>
                    {[0, 1, 2, 3, 4].map((a) => <div key={a} className="heatmap-axis">{a}</div>)}
                    {[0, 1, 2, 3, 4].map((h) => (
                      <React.Fragment key={h}>
                        <div className="heatmap-axis">{h}</div>
                        {[0, 1, 2, 3, 4].map((a) => {
                          const p = simPred.matrix[h][a];
                          const alpha = Math.min(0.92, Math.max(0.08, p / simPred.maxP));
                          const bg = h > a
                            ? `rgba(231,107,75,${alpha})`
                            : h === a
                              ? `rgba(183,165,138,${alpha})`
                              : `rgba(119,126,145,${alpha})`;
                          return (
                            <div key={a} className="heatmap-cell" style={{ background: bg, color: alpha > 0.5 ? "#171714" : "var(--text)", fontWeight: alpha > 0.5 ? 800 : 500 }}>
                              {(p * 100).toFixed(1)}%
                            </div>
                          );
                        })}
                      </React.Fragment>
                    ))}
                  </div>
                  <div className="heatmap-legend">
                    <span><i className="legend-home" /> Kandang unggul</span>
                    <span><i className="legend-draw" /> Seri</span>
                    <span><i className="legend-away" /> Tandang unggul</span>
                  </div>
                </div>
              </section>
            </div>
          </section>
        )}

        {tab === "klasemen" && (
          <section className="standings-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">LEAGUE TABLE / 04</span>
                <h2>Klasemen & Rating</h2>
                <p className="fixtures-description">
                  Posisi klub dan indikator performa berdasarkan data kompetisi.
                </p>
              </div>
              <span className="section-count">
                {leaguesData[stLg].teams.length} KLUB
              </span>
            </div>

            <div className="standings-filters league-filter">
              {Object.entries(leaguesData).map(([k, v]) => (
                <button
                  key={k}
                  className={stLg === k ? "selected" : ""}
                  onClick={() => setStLg(k)}
                >
                  {v.flag} {v.short}
                </button>
              ))}
            </div>

            <div className="standings-intro">
              <span>{leaguesData[stLg].flag} {leaguesData[stLg].name}</span>
              <span>PERFORMA TIM / STATISTIK</span>
            </div>

            <div className="standings-panel">
              <table className="standings-table">
                <thead>
                  <tr>
                    <th className="standing-rank">POS</th>
                    <th className="standing-club">KLUB</th>
                    <th>MAIN</th>
                    <th>SG</th>
                    <th>POIN</th>
                    <th>ATT</th>
                    <th>DEF</th>
                  </tr>
                </thead>
                <tbody>
                  {leaguesData[stLg].teams.map((t) => {
                    const r = ratingOf(t, leaguesData[stLg].avg);
                    return (
                      <tr key={t.name}>
                        <td className="standing-rank">{String(t.pos).padStart(2, "0")}</td>
                        <td className="standing-club">{t.name}</td>
                        <td>{t.mp}</td>
                        <td className={t.gd >= 0 ? "standing-positive" : "standing-negative"}>
                          {t.gd > 0 ? `+${t.gd}` : t.gd}
                        </td>
                        <td className="standing-points">{t.pts}</td>
                        <td className="standing-rating">{r.att.toFixed(2)}</td>
                        <td className="standing-rating">{r.def.toFixed(2)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="standings-note">
              <span>ATT</span> Rating serangan
              <span>DEF</span> Rating pertahanan
              <span>SG</span> Selisih gol
            </div>
          </section>
        )}

        {tab === "intel" && (
          <section className="intel-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">MATCH INTELLIGENCE / 05</span>
                <h2>Analisis pertandingan</h2>
                <p className="fixtures-description">
                  Pembacaan probabilitas berdasarkan model statistik DITTT VISION.
                </p>
              </div>
              <span className="section-count">MODEL ESTIMATE</span>
            </div>

            <div className="intel-match-header">
              <span>{leaguesData[intelMatch.league].flag} {leaguesData[intelMatch.league].name}</span>
              <div className="intel-teams">
                <strong>{intelMatch.home}</strong>
                <span>VS</span>
                <strong>{intelMatch.away}</strong>
              </div>
              <span>ESTIMASI MODEL · BUKAN KEPASTIAN</span>
            </div>

            <div className="intel-xg-grid">
              <div className="intel-xg-item">
                <span>EXPECTED GOALS / HOME</span>
                <strong>{intelPred.lh.toFixed(2)}</strong>
                <small>{intelMatch.home}</small>
              </div>
              <div className="intel-xg-item">
                <span>EXPECTED GOALS / AWAY</span>
                <strong>{intelPred.la.toFixed(2)}</strong>
                <small>{intelMatch.away}</small>
              </div>
            </div>

            <div className="intel-block">
              <div className="intel-block-heading">
                <span>01 / OUTCOME PROBABILITY</span>
                <h3>Probabilitas hasil</h3>
              </div>
              <div className="intel-outcomes">
                <div><span>1 · HOME WIN</span><strong>{(intelPred.pH * 100).toFixed(1)}%</strong></div>
                <div><span>X · DRAW</span><strong>{(intelPred.pD * 100).toFixed(1)}%</strong></div>
                <div><span>2 · AWAY WIN</span><strong>{(intelPred.pA * 100).toFixed(1)}%</strong></div>
              </div>
              <div className="intel-probability-track">
                <span style={{ width: `${intelPred.pH * 100}%` }} />
                <span style={{ width: `${intelPred.pD * 100}%` }} />
                <span style={{ width: `${intelPred.pA * 100}%` }} />
              </div>
            </div>

            <div className="intel-secondary-grid">
              <div className="intel-stat">
                <span>OVER 2.5 GOALS</span>
                <strong>{(intelPred.pO25 * 100).toFixed(1)}%</strong>
                <small>Probabilitas total gol minimal 3</small>
              </div>
              <div className="intel-stat">
                <span>BOTH TEAMS TO SCORE</span>
                <strong>{(intelPred.pBTTS * 100).toFixed(1)}%</strong>
                <small>Probabilitas kedua tim mencetak gol</small>
              </div>
            </div>

            <div className="intel-block">
              <div className="intel-block-heading">
                <span>02 / MOST LIKELY SCORES</span>
                <h3>Lima prediksi skor teratas</h3>
              </div>
              <div className="intel-score-list">
                {intelPred.topScores.map((score, index) => (
                  <div className="intel-score-row" key={`${score.h}-${score.a}`}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <strong>{score.h} – {score.a}</strong>
                    <span>{(score.p * 100).toFixed(2)}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="intel-block">
              <div className="intel-block-heading">
                <span>03 / SCORE DISTRIBUTION</span>
                <h3>Peta probabilitas skor</h3>
                <p className="fixtures-description">
                  Persentase peluang untuk setiap kombinasi skor 0 sampai 4.
                </p>
              </div>
              <div className="intel-matrix-wrap">
                <div className="intel-matrix-label">HOME ↓ / AWAY →</div>
                <div className="intel-matrix">
                  <div className="intel-matrix-cell intel-matrix-axis">H/A</div>
                  {[0, 1, 2, 3, 4].map((n) => (
                    <div className="intel-matrix-cell intel-matrix-axis" key={`a${n}`}>{n}</div>
                  ))}
                  {[0, 1, 2, 3, 4].map((h) => (
                    <React.Fragment key={`h${h}`}>
                      <div className="intel-matrix-cell intel-matrix-axis">{h}</div>
                      {[0, 1, 2, 3, 4].map((a) => {
                        const value = intelPred.matrix[h][a];
                        return (
                          <div
                            className="intel-matrix-cell"
                            key={`${h}-${a}`}
                            style={{ background: `rgba(231, 107, 75, ${Math.min(0.85, value / intelPred.maxP) * 0.75})` }}
                            title={`${h}-${a}: ${(value * 100).toFixed(2)}%`}
                          >
                            {(value * 100).toFixed(1)}
                          </div>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>
                <p className="intel-matrix-note">Nilai dalam persen (%). Warna lebih kuat menunjukkan probabilitas relatif lebih tinggi.</p>
              </div>
            </div>

            <div className="intel-disclaimer">
              <strong>CATATAN MODEL</strong>
              <p>
                Hasil ini merupakan estimasi matematis dari parameter dan data tim yang tersedia.
                Bukan hasil pertandingan, jaminan kemenangan, atau kepastian skor.
              </p>
            </div>
          </section>
        )}

        {tab === "team" && (
          <section className="team-profile-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">CLUB INTELLIGENCE / 06</span>
                <h2>Team Profile</h2>
                <p className="fixtures-description">
                  Profil klub berdasarkan data kompetisi dan model rating DITTT VISION.
                </p>
              </div>
              <span className="section-count">CLUB DATA</span>
            </div>

            <div className="team-profile-selectors">
              <label>
                <span>PILIH LIGA</span>
                <select
                  value={teamProfile.league}
                  onChange={(e) => {
                    const league = e.target.value;
                    setTeamProfile({
                      league,
                      team: leaguesData[league].teams[0]?.name ?? "",
                    });
                  }}
                >
                  {Object.entries(leaguesData).map(([key, league]) => (
                    <option key={key} value={key}>{league.name}</option>
                  ))}
                </select>
              </label>

              <label>
                <span>PILIH KLUB</span>
                <select
                  value={teamProfile.team}
                  onChange={(e) => setTeamProfile((prev) => ({
                    ...prev,
                    team: e.target.value,
                  }))}
                >
                  {leaguesData[teamProfile.league].teams.map((team) => (
                    <option key={team.name} value={team.name}>{team.name}</option>
                  ))}
                </select>
              </label>
            </div>

            {selectedProfileTeam && selectedProfileRating && (
              <>
                <div className="team-profile-identity">
                  <span>{leaguesData[teamProfile.league].flag} {leaguesData[teamProfile.league].name}</span>
                  <h3>{selectedProfileTeam.name}</h3>
                  <p>POSISI {String(selectedProfileTeam.pos).padStart(2, "0")} · DATA KOMPETISI</p>
                </div>

                <div className="team-profile-stats">
                  <div>
                    <span>PERTANDINGAN</span>
                    <strong>{selectedProfileTeam.mp}</strong>
                  </div>
                  <div>
                    <span>POIN</span>
                    <strong>{selectedProfileTeam.pts}</strong>
                  </div>
                  <div>
                    <span>SELISIH GOL</span>
                    <strong>{selectedProfileTeam.gd > 0 ? `+${selectedProfileTeam.gd}` : selectedProfileTeam.gd}</strong>
                  </div>
                  <div>
                    <span>POSISI LIGA</span>
                    <strong>{selectedProfileTeam.pos}</strong>
                  </div>
                </div>

                <div className="team-profile-ratings">
                  <div className="intel-block-heading">
                    <span>TEAM RATINGS / MODEL</span>
                    <h3>Indikator kekuatan tim</h3>
                  </div>
                  <div className="team-rating-row">
                    <div>
                      <span>ATTACK RATING</span>
                      <strong>{selectedProfileRating.att.toFixed(2)}</strong>
                    </div>
                    <div className="team-rating-track">
                      <span style={{ width: `${Math.min(100, selectedProfileRating.att / 2 * 100)}%` }} />
                    </div>
                  </div>
                  <div className="team-rating-row">
                    <div>
                      <span>DEFENCE RATING</span>
                      <strong>{selectedProfileRating.def.toFixed(2)}</strong>
                    </div>
                    <div className="team-rating-track">
                      <span style={{ width: `${Math.min(100, selectedProfileRating.def / 2 * 100)}%` }} />
                    </div>
                  </div>
                </div>

                <div className="team-profile-note">
                  <strong>METODOLOGI</strong>
                  <p>
                    Rating serangan dan pertahanan dihitung menggunakan data gol per pertandingan
                    jika tersedia, atau estimasi xG dan selisih gol dari dataset. Nilai ini merupakan
                    indikator model, bukan rating resmi kompetisi.
                  </p>
                </div>
              </>
            )}
          </section>
        )}

        {tab === "visual" && (
          <DataVisualization
            teams={(leaguesData[teamProfile.league]?.teams ?? [])
              .slice(0, 5)
              .map((team) => {
                const rating = ratingOf(
                  team,
                  leaguesData[teamProfile.league].avg
                );

                return {
                  name: team.name,
                  attack: rating.att,
                  defence: rating.def,
                };
              })}
            match={{
              home: intelMatch.home,
              away: intelMatch.away,
              pH: intelPred.pH * 100,
              pD: intelPred.pD * 100,
              pA: intelPred.pA * 100,
            }}
          />
        )}

        {tab === "ai" && (
          <section className="ai-search-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">DITTT VISION / 08</span>
                <h2>DITTT AI Search</h2>
                <p className="ai-description">
                  Eksplorasi sepak bola melalui analisis berbasis AI.
                </p>
              </div>
              <span className="section-count">POWERED BY GEMINI</span>
            </div>

            <form
              className="ai-search-form"
              onSubmit={(event) => {
                event.preventDefault();
                void handleAISearch();
              }}
            >
              <label htmlFor="ai-question">APA YANG INGIN KAMU ANALISIS?</label>
              <textarea
                id="ai-question"
                value={aiQuestion}
                onChange={(event) => setAiQuestion(event.target.value)}
                placeholder="Contoh: Analisis kekuatan dan kelemahan permainan Persija Jakarta..."
                maxLength={1000}
                rows={4}
              />
              <div className="ai-search-footer">
                <span>{aiQuestion.length}/1000 karakter</span>
                <button
                  type="submit"
                  disabled={aiLoading || aiQuestion.trim().length < 3}
                >
                  {aiLoading ? "MENGANALISIS..." : "ANALISIS SEKARANG →"}
                </button>
              </div>
            </form>

            {aiLoading && (
              <div className="ai-result">
                <span className="section-kicker">PROCESSING</span>
                <p>DITTT AI sedang menyusun analisis...</p>
              </div>
            )}

            {aiError && (
              <div className="ai-result ai-error">
                <span className="section-kicker">ERROR</span>
                <p>{aiError}</p>
              </div>
            )}

            {aiAnswer && (
              <article className="ai-result">
                <span className="section-kicker">HASIL ANALISIS / GEMINI</span>
                <div className="ai-answer">{aiAnswer}</div>
                <p className="ai-disclaimer">
                  Analisis AI dapat mengandung kekeliruan. Verifikasi fakta dan
                  statistik melalui sumber resmi.
                </p>
              </article>
            )}
          </section>
        )}

        <AiAnalysisCard />
      <LiveApiFootballCard />
      <ExtrasPanel />
    </main>
    </div>
  );
}