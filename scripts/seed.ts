import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";
import fs from 'fs';

const firebaseConfig = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));
const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

const stores = [
  { id: 'store-1', name: 'Naga Branch', code: 'NAG-01', address: '123 Main St', city: 'Naga', province: 'Camarines Sur', lat: 13.6218, lng: 123.1837, phone: '123-456-7890', timezone: 'Asia/Manila', is_active: true, opens_at: '08:00', closes_at: '22:00', has_drive_thru: true, has_delivery: true, created_at: new Date() },
  { id: 'store-2', name: 'Legazpi Branch', code: 'LEG-01', address: '456 Rizal St', city: 'Legazpi', province: 'Albay', lat: 13.1391, lng: 123.7353, phone: '123-456-7891', timezone: 'Asia/Manila', is_active: true, opens_at: '09:00', closes_at: '23:00', has_drive_thru: false, has_delivery: true, created_at: new Date() },
  { id: 'store-3', name: 'Daet Branch', code: 'DAE-01', address: '789 Vinzons Ave', city: 'Daet', province: 'Camarines Norte', lat: 14.1136, lng: 122.9553, phone: '123-456-7892', timezone: 'Asia/Manila', is_active: true, opens_at: '07:00', closes_at: '21:00', has_drive_thru: true, has_delivery: false, created_at: new Date() },
];

const categories = [
  { id: 'cat-burgers', name: 'Burgers', slug: 'burgers', description: 'Flame-grilled perfection', sort_order: 1, is_active: true },
  { id: 'cat-chicken', name: 'Chicken', slug: 'chicken', description: 'Crispy and juicy', sort_order: 2, is_active: true },
  { id: 'cat-sides', name: 'Sides', slug: 'sides', description: 'Perfect companions', sort_order: 3, is_active: true },
  { id: 'cat-drinks', name: 'Drinks', slug: 'drinks', description: 'Ice cold refreshments', sort_order: 4, is_active: true },
  { id: 'cat-desserts', name: 'Desserts', slug: 'desserts', description: 'Sweet endings', sort_order: 5, is_active: true },
  { id: 'cat-breakfast', name: 'Breakfast', slug: 'breakfast', description: 'Start your day right', sort_order: 6, is_active: true },
];

const menu_items = [
  { id: 'item-1', category_id: 'cat-burgers', name: 'Classic Flame Burger', slug: 'classic-flame', base_price: 150, calories: 550, is_active: true, is_featured: true, prep_seconds: 180, sort_order: 1, tags: ['bestseller'] },
  { id: 'item-2', category_id: 'cat-burgers', name: 'Double Inferno Burger', slug: 'double-inferno', base_price: 250, calories: 850, is_active: true, is_featured: false, prep_seconds: 240, sort_order: 2, tags: ['spicy'] },
  { id: 'item-3', category_id: 'cat-chicken', name: '2pc Flame Chicken', slug: '2pc-chicken', base_price: 180, calories: 600, is_active: true, is_featured: true, prep_seconds: 420, sort_order: 1, tags: ['bestseller'] },
  { id: 'item-4', category_id: 'cat-chicken', name: 'Spicy Chicken Sandwich', slug: 'spicy-chicken-sand', base_price: 160, calories: 520, is_active: true, is_featured: false, prep_seconds: 200, sort_order: 2, tags: ['spicy'] },
  { id: 'item-5', category_id: 'cat-sides', name: 'Ember Fries', slug: 'ember-fries', base_price: 70, calories: 350, is_active: true, is_featured: false, prep_seconds: 120, sort_order: 1, tags: [] },
  { id: 'item-6', category_id: 'cat-sides', name: 'Onion Rings', slug: 'onion-rings', base_price: 85, calories: 400, is_active: true, is_featured: false, prep_seconds: 150, sort_order: 2, tags: [] },
  { id: 'item-7', category_id: 'cat-drinks', name: 'Cola', slug: 'cola', base_price: 50, calories: 150, is_active: true, is_featured: false, prep_seconds: 30, sort_order: 1, tags: [] },
  { id: 'item-8', category_id: 'cat-drinks', name: 'Iced Tea', slug: 'iced-tea', base_price: 45, calories: 120, is_active: true, is_featured: false, prep_seconds: 30, sort_order: 2, tags: [] },
  { id: 'item-9', category_id: 'cat-desserts', name: 'Vanilla Sundae', slug: 'vanilla-sundae', base_price: 60, calories: 250, is_active: true, is_featured: false, prep_seconds: 45, sort_order: 1, tags: [] },
  { id: 'item-10', category_id: 'cat-breakfast', name: 'Longganisa Meal', slug: 'longganisa-meal', base_price: 140, calories: 650, is_active: true, is_featured: false, prep_seconds: 240, sort_order: 1, tags: [] },
];

const modifier_groups = [
  { id: 'modgrp-1', name: 'Add Extras', selection_type: 'multiple', min_select: 0, max_select: 3, is_required: false },
  { id: 'modgrp-2', name: 'Remove Ingredients', selection_type: 'multiple', min_select: 0, max_select: 3, is_required: false },
];

const modifiers = [
  { id: 'mod-1', modifier_group_id: 'modgrp-1', name: 'Extra Cheese', price_delta: 20, is_default: false, is_active: true, sort_order: 1 },
  { id: 'mod-2', modifier_group_id: 'modgrp-1', name: 'Bacon', price_delta: 40, is_default: false, is_active: true, sort_order: 2 },
  { id: 'mod-3', modifier_group_id: 'modgrp-2', name: 'No Pickles', price_delta: 0, is_default: false, is_active: true, sort_order: 1 },
  { id: 'mod-4', modifier_group_id: 'modgrp-2', name: 'No Onions', price_delta: 0, is_default: false, is_active: true, sort_order: 2 },
];

const item_modifier_groups = [
  { id: 'img-1', menu_item_id: 'item-1', modifier_group_id: 'modgrp-1', sort_order: 1 },
  { id: 'img-2', menu_item_id: 'item-1', modifier_group_id: 'modgrp-2', sort_order: 2 },
  { id: 'img-3', menu_item_id: 'item-2', modifier_group_id: 'modgrp-1', sort_order: 1 },
  { id: 'img-4', menu_item_id: 'item-2', modifier_group_id: 'modgrp-2', sort_order: 2 },
];

const combos = [
  { id: 'combo-1', name: 'Classic Burger Meal', description: 'Burger with fries and drink', price: 250, is_active: true },
];

const combo_slots = [
  { id: 'cslot-1', combo_id: 'combo-1', label: 'Main', sort_order: 1 },
  { id: 'cslot-2', combo_id: 'combo-1', label: 'Side', sort_order: 2 },
  { id: 'cslot-3', combo_id: 'combo-1', label: 'Drink', sort_order: 3 },
];

const combo_slot_options = [
  { id: 'csopt-1', combo_slot_id: 'cslot-1', menu_item_id: 'item-1', price_delta: 0 },
  { id: 'csopt-2', combo_slot_id: 'cslot-2', menu_item_id: 'item-5', price_delta: 0 },
  { id: 'csopt-3', combo_slot_id: 'cslot-2', menu_item_id: 'item-6', price_delta: 15 },
  { id: 'csopt-4', combo_slot_id: 'cslot-3', menu_item_id: 'item-7', price_delta: 0 },
  { id: 'csopt-5', combo_slot_id: 'cslot-3', menu_item_id: 'item-8', price_delta: 0 },
];

async function seed() {
  console.log("Starting seed...");
  for (const s of stores) await setDoc(doc(db, 'stores', s.id), s);
  for (const c of categories) await setDoc(doc(db, 'categories', c.id), c);
  for (const mi of menu_items) await setDoc(doc(db, 'menu_items', mi.id), mi);
  for (const mg of modifier_groups) await setDoc(doc(db, 'modifier_groups', mg.id), mg);
  for (const m of modifiers) await setDoc(doc(db, 'modifiers', m.id), m);
  for (const img of item_modifier_groups) await setDoc(doc(db, 'item_modifier_groups', img.id), img);
  for (const c of combos) await setDoc(doc(db, 'combos', c.id), c);
  for (const cs of combo_slots) await setDoc(doc(db, 'combo_slots', cs.id), cs);
  for (const cso of combo_slot_options) await setDoc(doc(db, 'combo_slot_options', cso.id), cso);
  console.log("Seed complete.");
  process.exit(0);
}

seed().catch(console.error);
