#!/usr/bin/env python3
"""Builds the product pages under /shop/<slug>/index.html from the PRODUCTS list.
Run from the repo root:  python3 shop/make_pages.py [slug ...]"""
import sys, os, html
import datetime as _dt

SITE = "https://marymarii.com"
ETSY = "https://www.etsy.com/listing/"

V = "../../img/video/"
S = "../../img/shop/"
AM = "Alligator Bear Cat Dog Elephant Fish Giraffe Hippo Iguana Jellyfish Koala Lion Mouse".split()
NZ = "Narwhal Octopus Pig Quail Rabbit Snake Turtle Unicorn Vulture Whale X-ray_Fish Yak Zebra".split()
N123 = "Dinosaur Duck Crab Ladybug Bee Snail Frog Panda Monkey Cow Sheep Chick Butterfly Dolphin Seal Flamingo Squirrel Parrot Tiger Dragon".split()
ABC_STEPS = [("Trace & connect", "Trace the big letter in the right stroke order, then connect the dots on the animal and color it."),
             ("Scan", "A grown-up scans the QR code on the page with the phone camera. The magic camera opens in the browser."),
             ("Watch it come alive", "Point the phone at the page and the animal comes alive in your child's own colors.")]
N_STEPS = [("Count & connect", "Trace the number and its word, count the pictures, then connect the dots and color the animal."),
           ("Scan", "A grown-up scans the QR code on the page with the phone camera. The magic camera opens in the browser."),
           ("Watch it come alive", "The animal hops the same number of times as the number on the page, then dances.")]
ABC_FAQ = [("What age is it for?", "Ages 3–6: preschool, kindergarten and homeschool. Little ones trace, older ones write the letter on their own."),
           ("Is the artwork made with AI?", "No. The letters and animals are drawn with our own drawing code.")]

PRODUCTS = {
  "christmas": dict(
    short="Christmas Dot to Dot",
    payhip="EGtDe", etsy="4623775202", price="4.99",
    name="Christmas Coloring Pages That Come Alive",
    kicker="15 dot-to-dot pages · ages 4–8",
    lead="15 Christmas dot-to-dots, from a little hedgehog to a big polar bear. When the picture is colored in, scan it, and the drawing comes alive and dances in your child's own colors. No app needed.",
    video=V+"real-scan-bear.mp4", poster=V+"real-scan-bear.jpg",
    video_note="Real phone, real page, no edits: a colored Polar Bear page scanned with the magic camera.",
    grid_title="All 15 pages", grid=[(f"../../img/{k}-sm.jpg", n) for k, n in [
      ("hedgehog","Hedgehog"),("gift","Gift Box"),("bell","Bell"),("stocking","Stocking"),("snowman","Snowman"),
      ("gingerbread","Gingerbread Man"),("penguin","Penguin"),("tree","Christmas Tree"),("owl","Owl"),("santa","Santa"),
      ("house","Gingerbread House"),("bunny","Bunny"),("fox","Fox"),("reindeer","Reindeer"),("bear","Polar Bear")]],
    included=["15 Christmas dot-to-dot pages, from easy (30 dots) to tricky (73 dots)",
              "Every page has a QR code for the magic camera",
              "2 PDF files: A4 and US Letter",
              "Made for black-and-white printers"],
    ai=True, final="Make Christmas a little more magic",
    title="Christmas Coloring Pages That Come Alive · Printable Dot to Dot for Kids",
    desc="15 printable Christmas dot-to-dot coloring pages for kids ages 4–8. Color the page, scan it with your phone and watch it come alive. No app needed. A4 + US Letter PDF.",
  ),
  "abc-a-m": dict(
    short="Alphabet A–M",
    payhip="ThytP", etsy="4624015371", price="4.99",
    name="Alphabet Tracing A–M That Comes Alive",
    kicker="13 letter pages · ages 3–6",
    lead="Letters and pencil control, without the battle. Trace the letter, connect the dots, color the animal friend, then scan the page and watch it come alive. 13 letters, ages 3–6. No app needed.",
    video=V+"real-scan-narwhal-2.mp4", poster=V+"real-scan-narwhal-2.jpg",
    video_note="Real phone scan of a page from the series (N is for Narwhal). Every A–M page works the same way.",
    grid_title="All 13 letters", grid=[(S+f"abc-{c}.jpg", f"{c.upper()} · {a}") for c, a in zip("abcdefghijklm", AM)],
    included=["13 letter pages, A to M: " + ", ".join(AM),
              "On every page: a big capital and lowercase letter with numbered stroke order, a dot-to-dot animal, two practice rows and boxes for your child's name",
              "Every page has a QR code for the magic camera",
              "2 PDF files: A4 and US Letter (cover, how-it-works page, 13 letter pages and a color-ideas page)",
              "Made for black-and-white printers"],
    steps=ABC_STEPS, faq=ABC_FAQ, final="Learn the letters with a little magic",
    title="Alphabet Tracing Worksheets A–M That Come Alive · Printable for Preschool",
    desc="13 printable letter tracing pages A–M for ages 3–6: stroke order, handwriting practice and a dot-to-dot animal that comes alive when you scan the page. No app. A4 + US Letter PDF.",
  ),
  "abc-n-z": dict(
    short="Alphabet N–Z",
    payhip="8MTQZ", etsy="4624410579", price="4.99",
    name="Alphabet Tracing N–Z That Comes Alive",
    kicker="13 letter pages · ages 3–6",
    lead="Letters and pencil control, without the battle. Trace the letter, connect the dots, color the animal friend, then scan the page and watch it come alive. 13 letters, ages 3–6. No app needed.",
    video=V+"real-scan-narwhal-2.mp4", poster=V+"real-scan-narwhal-2.jpg",
    video_note="Real phone, real page: N is for Narwhal, scanned with the magic camera.",
    grid_title="All 13 letters", grid=[(S+f"abc-{c}.jpg", f"{c.upper()} · {a.replace('_',' ')}") for c, a in zip("nopqrstuvwxyz", NZ)],
    included=["13 letter pages, N to Z: " + ", ".join(a.replace('_',' ') for a in NZ),
              "On every page: a big capital and lowercase letter with numbered stroke order, a dot-to-dot animal, two practice rows and boxes for your child's name",
              "Every page has a QR code for the magic camera",
              "2 PDF files: A4 and US Letter",
              "Made for black-and-white printers"],
    steps=ABC_STEPS, faq=ABC_FAQ, final="Finish the alphabet with a little magic",
    title="Alphabet Tracing Worksheets N–Z That Come Alive · Printable for Preschool",
    desc="13 printable letter tracing pages N–Z for ages 3–6: stroke order, handwriting practice and a dot-to-dot animal that comes alive when you scan the page. No app. A4 + US Letter PDF.",
  ),
  "123": dict(
    short="Numbers 1–20",
    payhip="ubg1k", etsy="4624717605", price="4.99",
    name="Number Tracing 1–20 That Comes Alive",
    kicker="20 number pages · ages 3–6",
    lead="Counting practice they actually ask for. Trace the number and its word, count the pictures, connect the dots, then scan the page: count to 7 and the frog hops 7 times!",
    video=V+"real-scan-duck.mp4", poster=V+"real-scan-duck.jpg",
    video_note="Real phone, real page, no edits: 2 is for Duck, scanned with the magic camera.",
    grid_title="All 20 numbers", grid=[(S+f"n{i}.jpg", f"{i} · {a}") for i, a in enumerate(N123, 1)],
    included=["20 number pages, 1 to 20, each with its own animal",
              "On every page: a big number with a stroke start and arrow, the number word to trace, a counting box with ten-frames, a dot-to-dot animal and a practice row",
              "Every page has a QR code for the magic camera",
              "2 PDF files: A4 and US Letter",
              "Made for black-and-white printers"],
    steps=N_STEPS, faq=[("What age is it for?", "Ages 3–6: preschool, kindergarten and homeschool counting practice."),
                        ("Is the artwork made with AI?", "No. The numbers and animals are drawn with our own drawing code.")],
    final="Make counting a little more magic",
    title="Number Tracing Worksheets 1–20 That Come Alive · Printable Counting for Preschool",
    desc="20 printable number tracing pages 1–20 for ages 3–6: trace, count and connect the dots. Scan the page and the animal hops and dances. No app. A4 + US Letter PDF.",
  ),
  "learning-bundle": dict(
    short="Preschool Learning Bundle",
    story="story-learning-bundle.html", payhip="fFsvI", etsy="4624719417", price="9.99",
    name="Preschool Learning Bundle: ABC A–Z + Numbers 1–20",
    kicker="46 pages · ages 3–6 · save 33%",
    hook="What if their drawing could come alive?",
    hero_page=S+"abc-n.jpg",
    lead="They trace, join the dots and color. You scan the page, and their own drawing comes alive. A–Z and 1–20.",
    video=V+"real-scan-narwhal-2.mp4", poster=V+"real-scan-narwhal-2.jpg",
    video_note="Real phone, real page: N is for Narwhal, scanned with the magic camera.",
    grid_title="All 46 pages", grid=[(S+f"abc-{c}.jpg", f"{c.upper()} · {a.replace('_',' ')}") for c, a in zip("abcdefghijklmnopqrstuvwxyz", AM + NZ)]
                                   + [(S+f"n{i}.jpg", f"{i} · {a}") for i, a in enumerate(N123, 1)],
    included=["Letter Tracing A–M (13 pages), Letter Tracing N–Z (13 pages) and Number Tracing 1–20 (20 pages)",
              "€14.97 if bought separately, €9.99 together (€4.00 in our sale until 10 Jan)" if _dt.date.today().isoformat() <= "2027-01-10" else "€14.97 if bought separately, €9.99 together",
              "Every page has a QR code for the magic camera",
              "2 PDF files: A4 and US Letter (55 pages each, with covers and how-it-works pages)",
              "Made for black-and-white printers"],
    steps=ABC_STEPS, faq=ABC_FAQ, final="A whole year of letters and numbers",
    title="Preschool Learning Bundle · Alphabet A–Z + Numbers 1–20 That Come Alive",
    desc="46 printable tracing pages for ages 3–6: the whole alphabet and numbers 1–20, each with a dot-to-dot animal that comes alive when you scan the page. No app. A4 + US Letter PDF.",
  ),
  "feelings": dict(
    short="My Feelings Friends",
    payhip="PIfFw", etsy="4628099771", price="4.99",
    name="My Feelings Friends: Feelings & Calm-Down Pack",
    kicker="16 pages · ages 3–7",
    lead="Big feelings, a little help. Your child names the feeling, finds it in their body, then breathes slowly together with the animal they colored.",
    video=V+"feelings-breathe.mp4", poster=V+"feelings-breathe.jpg",
    video_note="Screen recording of the magic camera with a photo of a colored Happy Dog page: the dog shows the feeling, then leads slow breaths.",
    grid_title="What's inside", grid=[(S+f"feel-p{n}.jpg", c) for n, c in [
      (1,"Cover"),(2,"Guide for grown-ups"),(3,"Happy Dog"),(4,"Sad Hippo"),(5,"Angry Bear"),(6,"Scared Mouse"),(7,"Worried Koala"),(8,"Excited Bunny"),
      (9,"Proud Lion"),(10,"Calm Cat"),(11,"How big is my feeling?"),(12,"Calm-down cards"),(13,"More calm-down cards"),(14,"Weekly check-in"),(15,"Matching pictures"),(16,"Matching words")]],
    included=["8 feeling pages: Happy Dog, Sad Hippo, Angry Bear, Scared Mouse, Worried Koala, Excited Bunny, Proud Lion and Calm Cat",
              "On every feeling page: trace the word, color where you feel it, a dot-to-dot animal, an \"I feel … when…\" drawing box and a 1–5 \"How big is it?\" scale",
              "\"How big is my feeling?\" scale, 6 calm-down cards, a weekly check-in chart and matching cards",
              "A one-page guide for grown-ups",
              "2 PDF files: A4 and US Letter",
              "Made for black-and-white printers"],
    steps=[("Trace & connect", "Trace the feeling word, color where you feel it in your body, then connect the dots and color the animal."),
           ("Scan", "Scan the QR code with the phone camera and point the phone at the page. No app needed."),
           ("Breathe together", "The animal acts out the feeling, then breathes slowly with your child: in as it grows, out as it shrinks, with a soft chime.")],
    faq=[("What age is it for?", "Ages 3–7: preschool, kindergarten and early grades, at home or in class."),
         ("Is it therapy?", "No. It's a learning activity for naming feelings and practicing calm breathing. If big feelings worry you, talk to your child's doctor, teacher or school counselor."),
         ("Is the artwork made with AI?", "No. The animals are drawn with our own drawing code.")],
    final="Help big feelings get smaller",
    title="Feelings Worksheets & Calm-Down Pack That Comes Alive · Printable for Kids 3–7",
    desc="Printable feelings pack for kids 3–7: 8 feeling pages, calm-down cards, a feelings scale and check-in chart. Scan a page and the animal breathes with your child. No app. A4 + US Letter PDF.",
  ),
  "kindness": dict(
    short="Kindness & Friendship",
    payhip="Kf3S7", etsy="4629898889", price="4.99",
    name="Kindness & Friendship Pages That Come Alive",
    kicker="12 kind ideas · 17 pages · ages 4–8",
    lead="Teach kindness without lectures. Each page has one kind idea, like sharing, saying sorry or asking before a hug. Your child connects the dots and colors the animal, you talk about the idea together, then scan the page: the friends act it out, in your child's own colors.",
    video=V+"kindness-sorry.mp4", poster=V+"kindness-sorry.jpg",
    video_note="Animation of the Sorry Cat story that plays in the magic camera when the page is scanned.",
    grid_title="What's inside", grid=[(S+f"kind-p{n}.jpg", c) for n, c in [
      (1,"Cover"),(2,"How it works"),(3,"Sharing Bear"),(4,"Taking Turns Bunny"),(5,"Helpful Dog"),(6,"Sorry Cat"),(7,"Thank-you Mouse"),(8,"Friendly Fox"),
      (9,"Listening Koala"),(10,"Gentle Lamb"),(11,"Huggy Panda"),(12,"Cheering Lion"),(13,"Helpful Pig"),(14,"Kind-to-me Raccoon"),(15,"My Kindness Chart"),(16,"Friendship cards"),(17,"Kindness Superstar certificate")]],
    included=["12 kind-idea pages: sharing, taking turns, helping a friend, saying sorry, saying thank you, inviting to play, listening, being gentle, asking before a hug, cheering friends on, helping at home and being kind to yourself",
              "On every page: a dot-to-dot animal (34 to 40 dots), the kind idea, a question to talk about, a line to fill in and a QR code for the magic camera",
              "A kindness chart, friendship cards to color, cut and give, and a Kindness Superstar certificate",
              "2 PDF files: A4 and US Letter",
              "Made for black-and-white printers"],
    steps=[("Connect & color", "Connect the dots, color the animal, then talk about the kind idea and fill in the line together."),
           ("Scan", "Scan the QR code with the phone camera and point the phone at the page. No app needed."),
           ("Watch them act it out", "The animal comes alive in your child's colors and acts out the kind idea with a friend, then asks your child a question.")],
    faq=[("What age is it for?", "Ages 4–8: at home, in class or in a homeschool morning."),
         ("Do I need to print in color?", "No. The pages are made for black-and-white printers, and your child adds the color."),
         ("Is the artwork made with AI?", "No. The animals and their stories are drawn with our own drawing code.")],
    final="Make kindness something they want to practice",
    title="Kindness & Friendship Activity Pages That Come Alive · Printable SEL for Kids 4–8",
    desc="12 printable kindness pages for ages 4–8: sharing, saying sorry, taking turns and more. Connect the dots, color, then scan: the friends act it out. No app. A4 + US Letter PDF.",
  ),
  "move": dict(
    short="Move Like the Animals",
    payhip="4Ul9M", etsy="4631397050", price="4.99",
    name="Move Like the Animals – Activity Pages That Come Alive",
    kicker="12 animal moves · 16 pages · ages 3–8",
    lead="Get the wiggles out. Your child connects the dots and colors the animal, then scans the page: the animal shows its move, hops, stomps or waddles, and counts to 5 so your child can do it too. A screen moment that gets kids moving, not sitting.",
    video=V+"move-frog.mp4", poster=V+"move-frog.jpg", hero_page=S+"move-p4.jpg",
    video_note="Animation of the Jumping Frog move that plays in the magic camera when the page is scanned.",
    grid_title="What's inside", grid=[(S+f"move-p{n}.jpg", c) for n, c in [
      (1,"Cover"),(2,"How it works"),(3,"Bunny hop"),(4,"Frog jump"),(5,"Flamingo balance"),(6,"Bear walk"),(7,"Crab walk"),(8,"Elephant stomp"),
      (9,"Monkey climb"),(10,"Penguin waddle"),(11,"Giraffe stretch"),(12,"Cat stretch"),(13,"Owl flap"),(14,"Turtle walk"),(15,"Move dice"),(16,"Certificate")]],
    included=["12 animal move pages: bunny hop, frog jump, flamingo balance, bear walk, crab walk, elephant stomp, monkey climb, penguin waddle, giraffe stretch, cat stretch, owl flap and turtle walk",
              "On every page: a dot-to-dot animal (30 to 38 dots), how to do the move, 5 circles to color as you count, and a QR code for the magic camera",
              "Two cut-out move dice and a Super Mover certificate",
              "A how-it-works page with safety tips for grown-ups",
              "2 PDF files: A4 and US Letter",
              "Made for black-and-white printers"],
    steps=[("Connect & color", "Connect the dots and color the animal."),
           ("Scan", "Scan the QR code with the phone camera and point the phone at the page. No app needed."),
           ("Move together", "The animal shows its move in your child's colors and counts to 5. Then it's your child's turn!")],
    faq=[("What age is it for?", "Ages 3–8: at home, in class or as a brain break."),
         ("Do I need a lot of space?", "No. A small clear spot on the floor is enough. Clear away toys and take socks off on slippery floors."),
         ("Is the artwork made with AI?", "No. The animals and their moves are drawn with our own drawing code.")],
    final="Turn wiggles into a game",
    title="Move Like the Animals – Printable Movement Activity Pages for Kids 3–8 That Come Alive",
    desc="12 printable animal move pages for ages 3–8: hop, stomp, waddle and stretch. Connect the dots, color, then scan: the animal shows the move. No app. A4 + US Letter PDF.",
  ),
  "winter-animals": dict(
    short="Winter Animals Dot to Dot",
    payhip="nN8q0", etsy="4628162625", price="4.99",
    name="Winter Animals Dot to Dot That Come Alive",
    kicker="15 dot-to-dot pages · ages 4–8",
    lead="A screen-light activity for snow days and long winter afternoons. Connect the dots on 15 winter animals, from an easy seal to a tricky yak, and color them in. Then scan the page: the animal comes alive in your child's own colors, does its winter move, and snow falls on the screen.",
    video=V+"winter-penguin.mp4", poster=V+"winter-penguin.jpg",
    video_note="Screen recording of the magic camera with a photo of a colored Penguin page: the penguin slides and snow falls.",
    grid_title="What's inside", grid=[(S+f"win-p{n}.jpg", c) for n, c in [
      (1,"Cover"),(2,"How it works"),(3,"Seal"),(4,"Beluga"),(5,"Penguin"),(6,"Orca"),(7,"Snow Hare"),(8,"Husky"),(9,"Arctic Fox"),(10,"Puffin"),
      (11,"Snowy Owl"),(12,"Walrus"),(13,"Polar Bear"),(14,"Narwhal"),(15,"Reindeer"),(16,"Moose"),(17,"Yak"),(18,"Who lives in the snow?"),(19,"Color ideas"),(20,"Certificate")]],
    included=["15 dot-to-dot pages, easy to tricky (30 to 64 dots, 1–4 stars)",
              "On every page: name boxes, a small color picture, a winter fact and a QR code for the magic camera",
              "\"Who lives in the snow?\" matching page, color ideas and a Winter Animal Expert certificate",
              "2 PDF files: A4 and US Letter",
              "Made for black-and-white printers"],
    steps=[("Connect & color", "Connect the dots from 1 to the end, then color the animal. The stars show how tricky each page is."),
           ("Scan", "Scan the QR code with the phone camera and point the phone at the page. No app needed."),
           ("Watch it snow", "The animal comes alive in your child's colors, does its winter move, and snow falls on the screen.")],
    faq=[("What age is it for?", "Ages 4–8. The easiest pages have about 30 dots, the trickiest 64."),
         ("Is the artwork made with AI?", "No. All 15 animals are drawn with our own drawing code.")],
    final="Make snow days a little more magic",
    title="Winter Animals Dot to Dot That Come Alive · Printable Winter Activity for Kids 4–8",
    desc="15 printable winter animal dot-to-dot pages for ages 4–8: penguin, polar bear, arctic fox and more. Scan a page and the animal comes alive while snow falls. No app. A4 + US Letter PDF.",
  ),
  "christmas-eve-box": dict(
    short="Christmas Eve Box",
    payhip="kLe15", etsy="4626639011", etsy_label="Get the Eve Box + Bingo pack on Etsy ↗", price="5.99",
    name="Christmas Eve Box Activity Pack",
    kicker="42 pages · ages 3–8",
    quick="Everything for Christmas Eve, ready to print tonight: a treasure hunt to their box, a reindeer hunt, picture bingo and 4 pages that come alive.",
    lead="A Christmas Eve the kids will remember, all evening long: a treasure hunt that leads to their Christmas Eve box, a reindeer hunt, picture bingo with a magic caller and dot-to-dot pages that come alive. No app needed, and you can print it tonight.",
    video=V+"real-scan-reindeer.mp4", poster=V+"real-scan-reindeer.jpg",
    video_note="A real scan: the reindeer page, colored in, comes alive on the phone.",
    hook="Christmas Eve, 4pm. \u201cIs it time yet?\u201d",
    adv=V+"evebox-ad.mp4", adv_poster=V+"evebox-ad.jpg",
    adv_note="Our 20-second film. The room scenes were made with AI; the reindeer coming alive is a real phone recording.",
    taster="christmas",
    grid_title="What's inside", grid=[(S+f"eb-p{n}.jpg", c) for n, c in [
      (1,"Overview"),(2,"Treasure hunt guide"),(3,"Clue cards"),(4,"More clue cards"),(6,"Reindeer hunt"),(7,"Hunt checklist"),
      (8,"Bingo: how to play"),(9,"Bingo card"),(33,"Calling cards"),(35,"Star markers"),(37,"Hedgehog"),(38,"Gingerbread Man"),
      (39,"Santa"),(40,"Reindeer"),(41,"Box tags"),(42,"Certificate")]],
    included=["Treasure hunt to the box: 11 rhyming clue cards and a blank card; the last clue has a QR code for a \"You found it!\" surprise",
              "Reindeer hunt: 15 Christmas friends to cut out and hide, with a picture checklist (no reading needed)",
              "Christmas Bingo: 12 cards in color and in black and white, calling cards, star markers and the Magic Bingo Caller",
              "4 dot-to-dot pages that come alive: Hedgehog, Gingerbread Man, Santa and Reindeer",
              "\"Do not open until Christmas Eve!\" box tags and an \"I found my Christmas Eve box!\" certificate",
              "2 PDF files: A4 and US Letter"],
    ai=True,
    steps=[("Print & hide", "Print the pages, hide the clue cards and the reindeer around the house."),
           ("Play", "Follow the clues to the box, find all the reindeer friends and play bingo with the magic caller."),
           ("Scan", "Scan a QR code with the phone camera: the caller, the surprise and the dot-to-dot pages open in the browser.")],
    faq=[("What age is it for?", "Ages 3–8. Grown-ups read the clues to little ones; the checklists and bingo use pictures."),
         ("Color or black and white?", "Both work. The bingo cards come in both versions.")],
    final="Make Christmas Eve a little more magic",
    title="Christmas Eve Box Activity Pack · Printable Treasure Hunt, Bingo & Dot to Dot",
    desc="A printable Christmas Eve box activity pack for kids 3–8: treasure hunt clues, a reindeer hunt, picture bingo with a magic caller and dot-to-dot pages that come alive. A4 + US Letter PDF.",
  ),
  "christmas-bingo": dict(
    short="Christmas Bingo",
    payhip="ReEpa", etsy="4626639011", etsy_label="Get the Eve Box + Bingo pack on Etsy ↗", price="2.99",
    taster="christmas",
    name="Christmas Bingo with a Magic Caller",
    kicker="12 picture cards · ages 3–8",
    quick="Picture bingo for up to 12 players, with a magic caller on your phone. Print it tonight, no app needed.",
    lead="Picture bingo for the whole family or the class party. Tap the magic caller on your phone to call the next picture and watch it dance. Tap BINGO! for a confetti party.",
    video=V+"bingo-caller.mp4", poster=V+"bingo-caller.jpg",
    video_note="The Magic Bingo Caller runs in any phone browser. No app, nothing is saved or sent.",
    grid_title="What's inside", grid=[(S+f"eb-p{n}.jpg", c) for n, c in [
      (8,"How to play"),(9,"Card 1"),(10,"Card 2"),(11,"Card 3"),(21,"Black-and-white card"),(33,"Calling cards"),(34,"B&W calling cards"),(35,"Star markers")]],
    included=["12 different bingo cards (3×3 with a FREE star), no two alike",
              "The same 12 cards in black and white, to save ink or color in",
              "15 calling cards in color and in black and white",
              "Star markers to cut out",
              "How-to-play page with a QR code for the Magic Bingo Caller",
              "2 PDF files: A4 and US Letter"],
    ai=True,
    steps=[("Print", "Print the cards and cut out the star markers."),
           ("Call", "Scan the QR code to open the magic caller, or use the calling cards."),
           ("BINGO!", "First full row shouts BINGO! Tap the button for a confetti party.")],
    faq=[("How many can play?", "2 or more. With 12 different cards it works for a whole class; print extra for more players."),
         ("Can non-readers play?", "Yes. Every square is a picture with its word.")],
    final="Bring bingo to the Christmas table",
    title="Christmas Bingo for Kids with a Magic Caller · Printable Picture Bingo",
    desc="Printable Christmas picture bingo for kids 3–8: 12 cards in color and black and white, calling cards and a magic caller on your phone. A4 + US Letter PDF.",
  ),
}

# --- Launch sale (JR, 18 Dec 2026): same % as the Payhip "Run Sale" campaigns and the Etsy sales.
# Pages built after SALE_END show normal prices again (rebuild on 11 Jan).
SALE_END, SALE_END_TXT = "2027-01-10", "10 Jan"
SALE = {"learning-bundle": 60, "christmas-eve-box": 50, "christmas-bingo": 0}  # everything else 40%
import datetime as _dt
from decimal import Decimal as _D, ROUND_HALF_UP as _UP, ROUND_HALF_DOWN as _DOWN
if _dt.date.today().isoformat() <= SALE_END:
    for _k, _p in PRODUCTS.items():
        _pct = SALE.get(_k, 40)
        if _pct:
            _p["was"], _p["sale_pct"] = _p["price"], _pct
            _p["price"] = str((_D(_p["price"]) * (100 - _pct) / 100).quantize(_D("0.01"), rounding=_DOWN))   # Payhip rounds down: 5.99 at 50% is 2.99
def price_html(p):
    return f'<s>€{p["was"]}</s> €{p["price"]}' if p.get("was") else f'€{p["price"]}'
def sale_note(p):
    return f'<p class="sale">{p["sale_pct"]}% off until {SALE_END_TXT}</p>' if p.get("was") else ""


CSS = """
@font-face{font-family:Gluten;font-weight:600;font-display:swap;src:url(../../fonts/gluten-latin-600-normal.woff2) format("woff2")}
@font-face{font-family:Gluten;font-weight:800;font-display:swap;src:url(../../fonts/gluten-latin-800-normal.woff2) format("woff2")}
@font-face{font-family:Figtree;font-weight:400;font-display:swap;src:url(../../fonts/figtree-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:Figtree;font-weight:700;font-display:swap;src:url(../../fonts/figtree-latin-700-normal.woff2) format("woff2")}
:root{--paper:#F3F7FF;--ink:#1C2541;--muted:#55617A;--red:#FF5A3C;--blush:#FFE6DF;--teal:#3FB5A4;--sun:#FFC83A;--grid:#D9E3F4}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--paper) radial-gradient(var(--grid) 2.2px,transparent 2.6px) 0 0/28px 28px;color:var(--ink);font:400 17px/1.6 Figtree,system-ui,sans-serif}
.wrap{max-width:1080px;margin:0 auto;padding:0 22px}
a{color:inherit}
header{position:sticky;top:0;z-index:5;background:rgba(243,247,255,.92);backdrop-filter:blur(6px);border-bottom:2px solid var(--grid)}
.nav{display:flex;align-items:center;justify-content:space-between;height:68px}
.nav img{height:42px;width:auto;display:block}
.nav nav a{font-weight:700;text-decoration:none;margin-left:22px;font-size:.95rem}
h1,h2,h3{font-family:Gluten,cursive;font-weight:800;line-height:1.1;margin:0}
h1{font-size:clamp(34px,5.4vw,56px)}
h2{font-size:clamp(28px,4vw,40px);text-align:center}
.hero{display:grid;grid-template-columns:1.05fr .95fr;gap:46px;align-items:center;padding:46px 0 30px}
.kicker{display:inline-block;background:var(--sun);font:800 17px Gluten;padding:8px 16px 4px;border-radius:30px;box-shadow:0 0 0 3px var(--ink);transform:rotate(-2deg);margin-bottom:18px}
.lead{font-size:1.12rem;color:var(--muted);margin:18px 0 24px}
.buy{display:flex;align-items:center;gap:18px;flex-wrap:wrap}
.price{font:800 40px Gluten}
.btn{display:inline-block;background:var(--red);color:#fff!important;font:800 22px Gluten;text-decoration:none;padding:16px 30px 11px;border-radius:40px;box-shadow:0 6px 0 var(--ink);border:3px solid var(--ink);transition:transform .12s}
.btn:hover{transform:translateY(-2px)}
.btn:active{transform:translateY(3px);box-shadow:0 2px 0 var(--ink)}
.alt{font-size:.92rem;color:var(--muted);margin-top:14px}
.ticks{list-style:none;padding:0;margin:22px 0 0;display:grid;gap:6px;font-weight:700}
.ticks li:before{content:"✓ ";color:#2f7d4f}
.phone{justify-self:center;width:min(330px,80vw);aspect-ratio:9/18.5;border:14px solid var(--ink);border-radius:46px;background:var(--ink);overflow:hidden;box-shadow:18px 18px 0 var(--teal);transform:rotate(3deg)}
.phone video{width:100%;height:100%;object-fit:cover;display:block;border-radius:32px}
.note{font-size:.85rem;color:var(--muted);text-align:center;margin-top:22px}
section{padding:56px 0}
.card{background:#fff;border:3px solid var(--ink);border-radius:26px;box-shadow:0 8px 0 var(--ink);padding:34px}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:30px}
.step{text-align:center}
.step b{display:inline-flex;width:54px;height:54px;border-radius:50%;background:var(--sun);border:3px solid var(--ink);align-items:center;justify-content:center;font:800 26px Gluten;margin-bottom:10px}
.step h3{font-size:24px;margin-bottom:6px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:18px;margin-top:30px}
.grid figure{margin:0;background:#fff;border-radius:14px;padding:8px;box-shadow:0 0 0 2px var(--grid);text-align:center}
.grid img{width:100%;height:auto;display:block;border-radius:8px}
.grid figcaption{font-size:.85rem;color:var(--muted);margin-top:4px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:28px}
.included li{margin:6px 0}
.free{background:var(--blush);text-align:center}
details{background:#fff;border:2px solid var(--grid);border-radius:16px;padding:14px 18px;margin:10px 0}
summary{font-weight:700;cursor:pointer}
.ai{font-size:.85rem;color:var(--muted);font-style:italic}
.final{text-align:center}
footer{background:var(--ink);color:#F3F7FF;padding:34px 0;font-size:.88rem;margin-top:40px}
footer .wrap{display:flex;justify-content:space-between;gap:18px;flex-wrap:wrap}
@media (max-width:820px){.hero,.two{grid-template-columns:1fr}.steps{grid-template-columns:1fr}.nav nav a:not(.shop){display:none}.phone{order:-1;width:min(260px,70vw)}}
"""

import json, re
def ages(p):
    m = re.search(r"ages (\d)–(\d)", p["kicker"]); return int(m.group(1)), int(m.group(2))

def jsonld(slug, p):
    lo, hi = ages(p)
    prod = {"@context": "https://schema.org", "@type": "Product", "name": p["name"], "description": p["desc"],
            "image": f"{SITE}/img/shop/card-{slug}.jpg", "url": f"{SITE}/shop/{slug}/", "sku": "MM-" + p["payhip"],
            "brand": {"@type": "Brand", "name": "MaryMarii"}, "category": "Printable kids activity pages (digital download)",
            "audience": {"@type": "PeopleAudience", "suggestedMinAge": lo, "suggestedMaxAge": hi},
            "offers": {"@type": "Offer", "price": p["price"], "priceCurrency": "EUR", **({"priceValidUntil": SALE_END} if p.get("was") else {}), "availability": "https://schema.org/InStock",
                       "url": f"{SITE}/shop/{slug}/", "seller": {"@type": "Organization", "name": "MaryMariiArt (Blissena OÜ)"}}}
    return '<script type="application/ld+json">' + json.dumps(prod, ensure_ascii=False) + '</script>'

PCSS = """
@font-face{font-family:Gluten;font-weight:800;font-display:swap;src:url(../../fonts/gluten-latin-800-normal.woff2) format("woff2")}
@font-face{font-family:Atkinson;font-weight:400;font-display:swap;src:url(../../fonts/atkinson-hyperlegible-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:Atkinson;font-weight:700;font-display:swap;src:url(../../fonts/atkinson-hyperlegible-latin-700-normal.woff2) format("woff2")}
:root{--ink:#1C2541;--muted:#55617A;--line:#DCE4F2;--soft:#F3F7FF}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:#F3F7FF;color:var(--ink);font:400 18px/1.6 Atkinson,system-ui,sans-serif}
a{color:inherit}
.wrap{max-width:1160px;margin:0 auto;padding:0 28px}
header{background:#F3F7FF;border-bottom:1px solid var(--line)}
.nav{display:flex;align-items:center;justify-content:space-between;height:84px}
.nav img{height:44px;width:auto;display:block}
.nav nav a{text-decoration:none;margin-left:28px;font-size:17px}
.nav nav a:hover{text-decoration:underline}
.nav nav a.shop{background:#FF5A3C;color:#fff;font-weight:700;padding:10px 20px 9px;border-radius:999px}
.nav nav a.shop:hover{background:#F04A2C;text-decoration:none}
.band{height:10px;background:var(--g)}
h1,h2,h3{font-family:Gluten,cursive;font-weight:800;line-height:1;margin:0}
h1{font-size:clamp(44px,6.2vw,80px)}
h2{font-size:clamp(34px,4.4vw,52px)}
.hero{display:grid;grid-template-columns:1.05fr .95fr;gap:56px;align-items:center;padding-top:64px;padding-bottom:80px}
.grp{font-weight:700;font-size:17px;color:var(--gt);margin:0 0 14px;text-decoration:none;display:inline-block}
.lead{font-size:21px;line-height:1.55;margin:22px 0 0;max-width:34em}
.buy{display:flex;align-items:center;gap:22px;flex-wrap:wrap;margin-top:34px}
.btn{display:inline-block;background:var(--ink);color:#fff!important;font:700 19px Atkinson,sans-serif;text-decoration:none;padding:17px 32px;border-radius:999px;min-height:44px}
.btn:hover{background:#0F1630}
.btn:focus-visible,a:focus-visible,summary:focus-visible{outline:3px solid var(--g);outline-offset:3px}
.link{font-weight:700}
.meta{font-size:16px;color:var(--muted);margin:18px 0 0}
.safe{font-size:15px;color:var(--muted);margin:12px 0 0}
.guar{display:flex;gap:8px;align-items:flex-start;font-size:15px;margin:14px 0 0;line-height:1.45}.guar svg{flex:none;margin-top:3px}.guar a{color:inherit}
.ticks{list-style:none;padding:0;margin:22px 0 0;display:grid;gap:8px;font-size:17px}
.ticks li{display:flex;gap:10px;align-items:center}
.ticks svg{flex:none}
.show{position:relative;min-height:560px;display:flex;justify-content:center;align-items:flex-end}
.show .pg{width:min(330px,62%);aspect-ratio:210/297;object-fit:cover;border-radius:6px;box-shadow:0 2px 0 var(--line),0 20px 44px rgba(28,37,65,.14);transform:rotate(-4deg);background:#fff}
.phone{width:min(310px,58%);aspect-ratio:1/2;margin-left:-90px;margin-bottom:-20px;border-radius:42px;background:var(--ink);padding:12px;box-shadow:0 26px 54px rgba(28,37,65,.28);transform:rotate(3deg)}
.phone video{width:100%;height:100%;object-fit:cover;display:block;border-radius:31px;background:#000}
.note{font-size:15px;color:var(--muted);text-align:center;margin:30px auto 0;max-width:30em}
section{padding:88px 0}
.how{background:var(--tint)}
.steps{list-style:none;margin:44px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:40px}
.steps li{display:flex;flex-direction:column;gap:10px}
.steps b{width:48px;height:48px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center;font-size:20px}
.steps h3{font:700 22px Atkinson,sans-serif}
.steps p{margin:0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:22px;margin-top:40px}
.grid figure{margin:0}
.grid img{width:100%;height:auto;display:block;border-radius:6px;box-shadow:0 8px 20px rgba(28,37,65,.1)}
.grid figcaption{font-size:15px;color:var(--muted);margin-top:8px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:56px;border-top:1px solid var(--line);padding-top:56px}
.two h3{font-size:34px;margin-bottom:12px}
.two li{margin:8px 0}
.ai{font-size:15px;color:var(--muted);font-style:italic}
.free{background:var(--ink);color:#fff}
.free .wrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:32px}
.free p{color:#E7E4DF;margin:14px 0 0}
.free .btn{background:#F2B92F;color:var(--ink)!important}
.ft-copy{flex:1 1 360px}.ft-box{flex:1 1 340px;max-width:440px}
.ft-form input[type=email]{width:100%;box-sizing:border-box;font:400 18px/1.3 Atkinson,system-ui,sans-serif;padding:14px 16px;border-radius:14px;border:0;margin:0 0 10px;color:var(--ink)}
.free .ft-btn{width:100%;background:#FF5A3C!important;color:#fff!important;border:0;cursor:pointer}
.ft-btn:disabled{opacity:.6}
.ft-err{display:none;color:#FFB4A6!important;font-size:15px}
.ft-opt{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.4;margin-top:14px;color:#E7E4DF}
.ft-opt input{margin-top:3px}
.free .ft-small{font-size:12px;margin-top:10px}
.ft-done{display:none}.ft-done h3{color:#fff;margin:0}
.ft-dl{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.ft-dl a{color:#fff;border:2px solid #fff;border-radius:999px;padding:8px 14px;font-weight:700;font-size:15px;text-decoration:none}
.ft-back{color:#fff}
.hook{font:800 clamp(22px,3vw,30px)/1.2 Gluten,"Atkinson",system-ui,sans-serif;color:#FF5A3C;margin:6px 0 4px}
.tl{margin-top:6px}.tl a{font-weight:700}
.adv{position:relative;max-width:440px;margin:0 auto;border-radius:22px;overflow:hidden;box-shadow:0 18px 40px rgba(28,37,65,.18)}
.adv video{display:block;width:100%;height:auto;aspect-ratio:4/5;background:#1C2541}
.snd{position:absolute;right:12px;bottom:12px;background:rgba(28,37,65,.78);color:#fff;border:0;border-radius:999px;padding:9px 14px;font:700 15px/1 Atkinson,system-ui,sans-serif;cursor:pointer}
.adnote{font-size:13px;color:var(--muted);text-align:center;margin:10px auto 0;max-width:30em}
@media (max-width:860px){.adv{max-width:300px}.hook{margin-top:0}}
.sale{margin:12px 0 0;font-weight:700;color:#C2381F}.btn s,.bar s,.buy s,.meta s{opacity:.7;font-weight:400;margin-right:4px}
.buy .btn,.bar .btn,.payhip-buy-button{background:#FF5A3C!important;color:#fff!important;border:0;box-shadow:none}
.payhip-buy-button:hover{background:#F04A2C!important}
@media (min-width:861px){.bar{display:flex!important;position:fixed;right:28px;bottom:28px;z-index:9;}.bar span{display:none}.bar .btn{font-size:18px;padding:15px 28px 12px;animation:mmbeat 2.8s ease-in-out 1s infinite}}
@media (min-width:861px) and (prefers-reduced-motion:reduce){.bar .btn{animation:none}}
.buy .btn:hover,.bar .btn:hover{background:#F04A2C}
@keyframes mmbeat{0%,100%{box-shadow:0 0 0 0 rgba(255,90,60,0)}50%{box-shadow:0 0 14px 5px rgba(255,90,60,.69)}}
.bar .btn{animation:mmbeat 2.8s ease-in-out 1s infinite}
@media (prefers-reduced-motion:reduce){.bar .btn{animation:none}}
.faq details{border-bottom:1px solid var(--line);padding:18px 0}
.faq summary{font-weight:700;font-size:19px;cursor:pointer}
.faq details p{margin:10px 0 0;max-width:46em}
.final{text-align:center}
.final .meta{margin-bottom:26px}
footer{border-top:1px solid var(--line);padding:32px 0 110px;font-size:15px;color:var(--muted)}
footer .wrap{display:flex;justify-content:space-between;gap:18px;flex-wrap:wrap}
.bar{display:none}
.bar,.st-bar{transform:translateY(180%);visibility:hidden;transition:transform .3s ease,visibility 0s .3s}.bar.on,.st-bar.on{transform:none;visibility:visible;transition:transform .3s ease}
@media (prefers-reduced-motion:reduce){.bar,.st-bar,.bar.on,.st-bar.on{transition:none}}
@media (min-width:861px) and (max-height:820px){.hero{padding-top:24px;align-items:start}.hero h1{font-size:clamp(40px,4.6vw,60px)}.hero .lead,.hero .quick{font-size:18px;margin-top:14px}.hero .buy{margin-top:20px}.hero .grp{margin-bottom:8px}.adv{max-width:360px}}
.facts{font-size:16px;line-height:1.45;margin:14px 0 0;color:var(--muted)}.facts strong{display:block;color:var(--ink)}
@media (max-width:860px){.hero,.two{grid-template-columns:1fr}.steps{grid-template-columns:1fr}.nav{height:64px}.nav img{height:32px}.nav nav{display:flex;align-items:center;white-space:nowrap}.nav nav a{margin-left:12px;font-size:14px}.nav nav a.shop{padding:7px 14px 6px}.show{min-height:0;padding:8px 10px 24px}.show .pg{width:56%}.phone{width:42%;margin-left:-48px}.hero{padding-top:28px;gap:20px}
.hero .media{order:-1}.show{min-height:0;padding:0 10px 4px}.note{display:none}
.lead{font-size:18px;margin-top:14px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.buy{margin-top:20px;gap:16px}.hero h1{font-size:44px}
main{display:flex;flex-direction:column}.sec-grid{order:1}.how{order:2}.after{order:3}section.free{order:4}main>.st,.faq{order:5}.final{order:6}.sec-grid{padding-top:40px}
.bar{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:9;background:#fff;border-top:1px solid var(--line);box-shadow:0 -6px 18px rgba(28,37,65,.07);padding:8px 16px calc(8px + env(safe-area-inset-bottom));align-items:center;justify-content:space-between;gap:12px}
.bar span{display:flex;flex-direction:column;min-width:0;line-height:1.25}.bar b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bar small{font-size:13px;color:var(--muted)}.bar .btn{white-space:nowrap;flex-shrink:0;padding:9px 18px 6px;font-size:16px}
.grid{grid-template-columns:repeat(2,1fr);gap:14px}
.hero .media{order:-1}.show .pg{width:40%;height:auto}.phone{width:54%;margin-left:-48px}
.quick+.lead{display:none}
.hero{padding-top:12px;gap:12px}.hero .grp{display:none}
.show{padding:0 10px}.phone{width:calc(clamp(170px,29svh,300px)*.5);padding:7px;border-radius:26px;margin:0 0 0 -34px}.phone video{border-radius:20px}.show .pg{width:calc(clamp(170px,29svh,300px)*.46)}
.adv{width:calc(clamp(170px,29svh,300px)*.8)}.snd{right:8px;bottom:8px;padding:8px 11px;font-size:13px}.adnote{font-size:12px;line-height:1.35;margin-top:6px}
.hook{font-size:20px;margin:0 0 4px}.hero h1{font-size:clamp(32px,9.2vw,40px)}.lead,.quick{font-size:17px;line-height:1.4;margin-top:10px}.buy{margin-top:14px;gap:10px 16px}
#free-taster{scroll-margin-top:0}section.free{padding:40px 0 56px}}
@media (max-width:370px){.nav nav a[href$="#how"]{display:none}}
.grid.short figure:nth-child(n+13){display:none}.gmore{text-align:center;margin:26px 0 0}.btn.ghost{background:#fff;color:var(--ink)!important;border:2px solid var(--ink);padding:12px 26px;cursor:pointer}
.local{font-size:15px;color:var(--ink);font-weight:700;margin:14px 0 0}
.quick{font-size:19px;font-weight:700;margin:16px 0 0;line-height:1.45}
"""
GROUPS = {"christmas-eve-box": "holidays", "christmas": "holidays", "christmas-bingo": "holidays", "feelings": "feelings", "kindness": "kindness",
          "learning-bundle": "school", "abc-a-m": "school", "abc-n-z": "school", "123": "school", "winter-animals": "busy", "move": "busy"}
GSTYLE = {"holidays": ("Holidays &amp; gifts", "#C93A30", "#B0302A", "#FDEDEB"), "feelings": ("Big feelings &amp; calm down", "#3E8EDE", "#2467AD", "#EAF3FC"),
          "kindness": ("Kindness &amp; friends", "#8A63D2", "#6B45B5", "#F2EDFB"), "school": ("Ready for school", "#4FA85A", "#2F7A3B", "#EDF7EE"),
          "busy": ("Busy &amp; screen-light", "#F2B92F", "#7D5A00", "#FFF6DC")}
TICK = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FF5A3C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12l5 5L20 6"/></svg>'

LOCK = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 1 1 6 0v3H9z"/></svg>'

def page(slug, p):
    e = html.escape
    gid = GROUPS.get(slug, "busy"); glabel, gcol, gtext, gtint = GSTYLE[gid]
    gcol, gtext, gtint = "#FF5A3C", "#C2381F", "#FFFFFF"  # product pages use the brand palette, like the home page
    grid = "".join(f'<figure><img src="{src}" alt="{e(n)} page" loading="lazy" width="300" height="424"><figcaption>{e(n)}</figcaption></figure>' for src, n in p["grid"])
    heropg = p.get("hero_page") or p["grid"][min(2, len(p["grid"]) - 1)][0]
    more_btn = (f'<p class="gmore"><button type="button" class="btn ghost" onclick="document.getElementById(\'pgrid\').classList.remove(\'short\');this.parentNode.remove()">Show all {len(p["grid"])} pages</button></p>' if len(p["grid"]) > 16 else "")
    inc = "".join(f"<li>{e(x)}</li>" for x in p["included"])
    buy_btn = f'<a class="btn payhip-buy-button" data-theme="none" data-product="{p["payhip"]}" href="https://payhip.com/b/{p["payhip"]}">Buy for {price_html(p)}</a>'
    etsy = ""  # Etsy link removed from our pages (15 Dec): an Etsy shop with few sales/reviews may put buyers off
    m = re.search(r"(\d+) pages", p["kicker"]); lo, hi = ages(p)
    facts = f'<strong>{m.group(1) + " printable pages • " if m else ""}A4 and US Letter • ages {lo}–{hi}</strong> You need a printer. A grown-up uses a phone for the magic.'
    steps = p.get("steps") or [("Connect & color", "Print a page, connect the dots and color the picture any way you like."),
        ("Scan", "Scan the QR code on the page with your phone camera. The magic camera opens in your browser."),
        ("Watch it come alive", "Point the phone at the page and the drawing comes alive in your child's own colors.")]
    steps_html = "".join(f'<li><b>{i}</b><h3>{e(html.unescape(t))}</h3><p>{e(d)}</p></li>' for i, (t, d) in enumerate(steps, 1))
    faq_html = "".join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in p.get("faq", []))
    ai = '<p class="ai">Some illustrations were created with the help of AI tools, then turned into dot-to-dot pages and checked by us.</p>' if p.get("ai") else ""
    h1 = p.get("short") or p["name"]
    quick = f'<p class="quick">{e(p["quick"])}</p>' if p.get("quick") else ""
    hook = f'<p class="hook">{e(p["hook"])}</p>' if p.get("hook") else ""
    if p.get("adv"):
        media = (f'<div class="adv"><video id="advid" src="{p["adv"]}" poster="{p["adv_poster"]}" autoplay muted loop playsinline preload="metadata" aria-label="20-second film about the {e(h1)}"></video>'
                 f'<button class="snd" type="button" aria-pressed="false">🔇 Tap for sound</button></div>'
                 f'<p class="adnote">{e(p["adv_note"])}</p>')
    else:
        media = (f'<div class="show"><img class="pg" src="{heropg}" alt="" width="330" height="467"><div class="phone"><video src="{p["video"]}" poster="{p["poster"]}" autoplay muted loop playsinline aria-label="Sample video: {e(p["video_note"])}"></video></div></div>'
                 f'<p class="note">{e(p["video_note"])}</p>')
    if p.get("taster") == "christmas":
        ft_title, ft_text, ft_button = ("Not ready to buy? Try a free Christmas page.",
            "Get our Christmas hedgehog dot-to-dot (plus a bonus A is for Alligator) by email. Print it tonight, color it together and scan it. See the magic first, then decide.",
            "Email me both pages")
        taster_link = '<p class="meta tl">Not ready yet? <a href="#free-taster">Try a free Christmas page first ↓</a></p>'
    else:
        ft_title, ft_text, ft_button = ("Not sure yet? Try two pages free.",
            "Print them tonight, color them together and scan them. See the magic before you buy.", "Email me both pages")
        taster_link = '<p class="meta tl">Not sure yet? <a href="#free-taster">Try two pages free first ↓</a></p>'
    story = ""
    if p.get("story"):
        story = (open(os.path.join(os.path.dirname(os.path.abspath(__file__)), p["story"])).read()
                 .replace("__PAYHIP__", p["payhip"]).replace("__PRICE__", price_html(p) + (" until " + SALE_END_TXT if p.get("was") else "")))
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(p['title'])}</title>
<meta name="description" content="{e(p['desc'])}">
<link rel="canonical" href="{SITE}/shop/{slug}/">
<meta property="og:title" content="{e(p['title'])}">
<meta property="og:description" content="{e(p['desc'])}">
<meta property="og:image" content="{SITE}/img/shop/card-{slug}.jpg">
<link rel="icon" href="../../brand/icon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="../../brand/icon-180.png">
<link rel="preload" href="../../fonts/atkinson-hyperlegible-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>{PCSS}
:root{{--g:{gcol};--gt:{gtext};--tint:{gtint}}}</style>
{jsonld(slug, p)}
</head>
<body id="top">
<header><div class="wrap nav">
  <a href="../../"><img src="../../brand/lockup-ink.png" alt="MaryMarii" width="186" height="56"></a>
  <nav><a href="../../#how">How it works</a><a href="../../#free">Free page</a><a class="shop" href="../">Shop</a></nav>
</div></header>
<main>
  <div class="wrap hero">
    <div>
      <a class="grp" href="../#{gid}">{glabel}</a>
      {hook}<h1>{e(h1)}</h1>
      {quick}<p class="lead">{e(p['lead'])}</p>
      <div class="buy">{buy_btn}<a class="link" href="#inside">See inside first ↓</a></div>
      {sale_note(p)}
      <p class="facts">{facts}</p>
      {taster_link}
      <p class="local" data-eur="{p['price']}" hidden></p>
      <p class="guar">{TICK}<span><strong>The magic works, or your money back.</strong> If a page doesn't come alive on your phone, email us and we'll refund you in full. <a href="../../terms/">Terms</a></span></p>
      <p class="safe">{LOCK}Secure checkout with card or PayPal. Your download link appears right after paying and is emailed to you.</p>
      <ul class="ticks"><li>{TICK}No app, no account</li><li>{TICK}Print at home, as often as you like</li><li>{TICK}Works with any phone camera</li></ul>
    </div>
    <div class="media">
      {media}
    </div>
  </div>

  <section class="how" id="how"><div class="wrap">
    <h2>How it works</h2>
    <ol class="steps">{steps_html}</ol>
  </div></section>

  <section class="sec-grid" id="inside"><div class="wrap">
    <h2>{e(p['grid_title'])}</h2>
    <p class="meta">A look at {len(p["grid"])} of the pages. <a href="#free-taster">Or try 2 free pages first.</a></p>
    <div class="grid{" short" if len(p["grid"]) > 16 else ""}" id="pgrid">{grid}</div>
    {more_btn}
  </div></section>

  <div class="wrap after"><div class="two">
    <div><h3>What you get</h3><ul>{inc}</ul>{ai}</div>
    <div><h3>Good to know</h3><ul><li>Digital download, nothing is shipped. Your download link appears right after paying and is also emailed to you.</li><li>You can print it for your own family, and for your own classroom or homeschool group. Please don't share, resell or upload the files.</li><li>The magic camera runs in the phone's browser. Nothing is saved or sent.</li><li>Giving it as a gift? Print a free gift card: <a href="../../free/MaryMarii-gift-cards-A4.pdf">A4</a> or <a href="../../free/MaryMarii-gift-cards-Letter.pdf">US Letter</a>.</li></ul></div>
  </div></div>

  <section class="free" id="free-taster" style="margin-top:88px"><div class="wrap">
    <div class="ft-copy"><h2>{e(ft_title)}</h2><p>{e(ft_text)}</p></div>
    <div class="ft-box">
      <form class="ft-form" novalidate>
        <input type="email" name="email" placeholder="Your email address" autocomplete="email" inputmode="email" required aria-label="Your email address" aria-describedby="ft-err">
        <button class="btn ft-btn" type="submit">{e(ft_button)}</button>
        <p class="ft-err" id="ft-err" role="alert"></p>
        <p class="ft-small">We email you both PDFs, and the download links also show here right away. You need a printer.</p>
        <label class="ft-opt"><input type="checkbox" name="optin"> Also email me new free pages and offers, like a welcome discount. Unsubscribe any time.</label>
        <p class="ft-small">For grown-ups. We only use your email for this. Sent with MailerLite.</p>
      </form>
      <div class="ft-done" aria-live="polite">
        <h3>Check your inbox 📬</h3>
        <p>Your free pages are on their way. Can't wait? Download them right here:</p>
        <div class="ft-dl"><a href="../../free/MaryMarii-free-page-hedgehog-A4.pdf" download>Hedgehog A4</a><a href="../../free/MaryMarii-free-page-hedgehog-Letter.pdf" download>Hedgehog Letter</a><a href="../../free/MaryMarii-free-page-A-alligator-A4.pdf" download>Alligator A4</a><a href="../../free/MaryMarii-free-page-A-alligator-Letter.pdf" download>Alligator Letter</a></div>
        <p style="margin-top:16px"><a class="ft-back" href="#top">Back to the {e(h1)} ↑</a></p>
      </div>
    </div>
  </div></section>

  {story}
  <section class="faq"><div class="wrap">
    <h2>Questions</h2>
    <div style="margin-top:28px">
    <details><summary>How do I get the files?</summary><p>Right after paying you get a download link on screen and by email. Download on a computer for easiest printing.</p></details>
    <details><summary>Do I need an app?</summary><p>No. Scan the QR code with the normal phone camera and the magic camera opens in the browser.</p></details>
    <details><summary>Which printer and paper?</summary><p>Any home printer, black and white is fine. Plain A4 or US Letter paper works; thicker paper is nicer for crayons and markers.</p></details>
    {faq_html}
    <details><summary>Can I give it as a gift?</summary><p>Yes! Buy it with your own email, then print our free gift card, write the gift on it and put it under the tree or in a stocking. Print the pages for the child or send them the PDF.</p></details>
    <details><summary>Can I use it in my classroom?</summary><p>Yes, you can print it for your own classroom or homeschool group. For a whole school, email us at info@marymarii.com.</p></details>
    </div>
  </div></section>

  <section class="final"><div class="wrap">
    <h2>{e(p["final"])}</h2>
    <p class="meta">Instant download, {price_html(p)}</p>
    {buy_btn}
  </div></section>
</main>
<div class="bar"><span><b>{e(h1)}</b><small>{price_html(p)} · instant download</small></span><a class="btn payhip-buy-button" data-theme="none" data-product="{p["payhip"]}" href="https://payhip.com/b/{p["payhip"]}">Buy now</a></div>
<footer><div class="wrap"><span>© 2026 MaryMariiArt, Blissena OÜ, Estonia</span><span>Checkout and file delivery are provided by Payhip (payments by Stripe or PayPal).</span><span class="legal"><a href="../../privacy/">Privacy policy</a> · <a href="../../terms/">Terms of sale</a> · <a href="../../contact/">Contact</a> · <a href="#" onclick="mmConsent();return false">Cookie settings</a></span></div></footer>
<script>
(function(){{var z='';try{{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}}catch(e){{}}
var r=null;
if(/^Europe\\/(London|Belfast|Guernsey|Jersey|Isle_of_Man)$/.test(z))r=['£',0.84];
else if(/^Pacific\\/(Auckland|Chatham)$/.test(z))r=['NZ$',1.91];
else if(/^America\\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Moncton|Montreal|Whitehorse|Yellowknife|Iqaluit|Glace_Bay|Goose_Bay)$/.test(z))r=['C$',1.60];
else if(/^(America\\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Indiana\\/.*|Kentucky\\/.*)|Pacific\\/Honolulu)$/.test(z))r=['US$',1.16];
if(!r)return;document.querySelectorAll('.local').forEach(function(el){{var v=(Math.round(parseFloat(el.dataset.eur)*r[1]*2)/2).toFixed(2);
el.textContent='That\u2019s about '+r[0]+v+'. The price is charged in euros and your bank converts it.';el.hidden=false;}});}})();
</script>
<script src="https://payhip.com/payhip.js" async></script>
<script>
document.addEventListener('click',function(e){{var a=e.target.closest&&e.target.closest('a[href]');if(!a||!window.goatcounter||!window.goatcounter.count)return;var h=a.getAttribute('href');
if(/payhip\\.com\\/b\\//.test(h)){{window.goatcounter.count({{path:'buy/{slug}',title:'Buy now click',event:true}});}}
else if(/etsy\\.com/i.test(h)){{window.goatcounter.count({{path:'etsy/{p.get("etsy")}',title:'Etsy link (product page)',event:true}});}}
else if(/\\.pdf($|\\?)/i.test(h)){{window.goatcounter.count({{path:'download/'+h.split('/').pop(),title:'Free PDF download',event:true}});}}}});
</script>
<script data-goatcounter="https://marymarii.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
<script src="../../consent.js" defer></script>
<script>
/* the floating Buy bar only shows when no other Buy button is on screen, and never over the free form */
(function(){{var bars=[].slice.call(document.querySelectorAll('.bar,.st-bar')),top=document.querySelector('.buy .btn'),low=document.querySelector('.final .btn'),box=document.querySelector('.ft-box');if(!bars.length||!top)return;
var was=null;
function seen(el){{if(!el)return false;var r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;}}
function u(){{var on=top.getBoundingClientRect().bottom<0&&!seen(low)&&!seen(box)&&!(box&&box.contains(document.activeElement));
if(on===was)return;was=on;bars.forEach(function(b){{b.classList.toggle('on',on);b.setAttribute('aria-hidden',String(!on));}});dispatchEvent(new Event('mm-bar'));}}
if('IntersectionObserver' in window){{var io=new IntersectionObserver(u,{{threshold:[0,.01,1]}});[top,low,box].forEach(function(e){{if(e)io.observe(e);}});}}
addEventListener('scroll',u,{{passive:true}});addEventListener('resize',u);addEventListener('pageshow',u);document.addEventListener('focusin',u);document.addEventListener('focusout',function(){{setTimeout(u,0);}});u();}})();
</script>
<script>
(function(){{var v=document.getElementById('advid'),s=document.querySelector('.snd');if(!v||!s)return;
s.addEventListener('click',function(){{v.muted=!v.muted;if(!v.muted){{v.currentTime=0;v.play();}}s.textContent=v.muted?'🔇 Tap for sound':'🔊 Sound on';s.setAttribute('aria-pressed',String(!v.muted));}});}})();
(function(){{var URL='https://assets.mailerlite.com/jsonp/2853616/forms/206221804399756473/subscribe';
var box=document.querySelector('.ft-box');if(!box)return;var form=box.querySelector('.ft-form'),done=box.querySelector('.ft-done'),err=box.querySelector('.ft-err'),btn=box.querySelector('.ft-btn'),label=btn.textContent;
var input=form.email,used=false,BAD="That doesn't look like a full email address. Please check it, for example name@mail.com.",FAIL="We couldn't send the pages just now. Please check your connection and try again.";
function error(t){{err.textContent=t;err.style.display=t?'block':'none';if(t){{input.setAttribute('aria-invalid','true');input.focus();}}else input.removeAttribute('aria-invalid');}}
input.addEventListener('focus',function(){{if(!used){{used=true;if(window.mmTrack)mmTrack('FreeFormOpen',{{content_name:'{slug}'}});}}}});
form.addEventListener('submit',function(e){{e.preventDefault();var email=input.value.trim();
if(!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(email)){{error(BAD);return;}}
error('');btn.disabled=true;btn.textContent='Sending…';
var fd=new FormData();fd.append('fields[email]',email);if(form.optin.checked)fd.append('gdpr[]','Email');fd.append('ml-submit','1');fd.append('anticsrf','true');
function ok(){{form.style.display='none';done.style.display='block';done.querySelector('.ft-dl a').focus();if(window.fbq)fbq('track','Lead',{{content_name:'free-pages'}});if(window.goatcounter&&goatcounter.count)goatcounter.count({{path:'free-pages-signup/{slug}',title:'Free pages signup ({slug})',event:true}});}}
// only say "on their way" when MailerLite really accepted the address
fetch(URL,{{method:'POST',body:fd}}).then(function(r){{return r.json();}}).then(function(j){{if(j&&j.success){{ok();return;}}btn.disabled=false;btn.textContent=label;error(j&&j.errors&&j.errors.fields&&j.errors.fields.email?BAD:FAIL);}})
.catch(function(){{btn.disabled=false;btn.textContent=label;error(FAIL);}});}});}})();
</script>
</body>
</html>
"""

def overview():
    e = html.escape
    groups = [("school", "Ready for school", "Pencil control, letters and counting, on pages they want to finish.", ["learning-bundle"]),
              ("busy", "Busy & screen-light", "For snow days and long afternoons: paper first, then 30 seconds of magic.", ["winter-animals", "move"]),
              ("feelings", "Big feelings & calm down", "Help your child name a feeling and calm down, together with an animal friend.", ["feelings"]),
              ("kindness", "Kindness & friends", "Teach kindness without lectures: one kind idea per page, and the friends act it out.", ["kindness"]),
              ("sets", "Letters and numbers, one set at a time", "The same pages as in the Learning Bundle, if you only need one part.", ["abc-a-m", "abc-n-z", "123"]),
              ("holidays", "Christmas", "Ready early for next December.", ["christmas-eve-box", "christmas", "christmas-bingo"])]
    benefit = {"learning-bundle": "The whole alphabet and numbers 1–20 in one download.", "winter-animals": "Penguins, seals and polar bears for days indoors.",
               "move": "Color the animal, then hop, stomp and stretch with it.", "feelings": "Find words for big feelings, then breathe together.",
               "kindness": "Sharing, taking turns and saying sorry, one page at a time.", "abc-a-m": "Alligator to Mouse, with stroke order.",
               "abc-n-z": "Narwhal to Zebra, with stroke order.", "123": "Trace the number, count along, then watch the animal hop.",
               "christmas-eve-box": "A treasure hunt, bingo and pages that come alive.", "christmas": "15 Christmas pages, from easy to tricky.",
               "christmas-bingo": "Picture bingo with a magic caller."}
    cards = ""
    for gid, gt, gl, slugs in groups:
        cards += f'<section class="grp" id="{gid}"><h2>{e(gt)}</h2><p class="glead">{e(gl)}</p><div class="pgrid">'
        for s in slugs:
            p = PRODUCTS[s]
            img = f"../img/shop/card-{s}.jpg"
            cards += f'''<article class="pc"><div class="sh-top"><h3><a href="{s}/">{e(p.get("short", p["name"]))}</a></h3><p>{e(benefit[s])}</p></div>
<a href="{s}/" class="pimg"><img src="{img}" alt="" loading="lazy" width="480" height="480"></a>
<p class="pk">{e(p["kicker"])} · instant download</p>
<div class="sh-btns"><a href="{s}/">Peek inside</a><a class="buy payhip-buy-button" data-theme="none" data-product="{p["payhip"]}" href="https://payhip.com/b/{p["payhip"]}">Buy · {price_html(p)}</a></div></article>'''
        cards += '</div></section>'
    css = CSS.replace("../../", "../")
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Shop · MaryMarii printable pages that come alive</title>
<meta name="description" content="Printable dot-to-dot, tracing and Christmas activity pages for kids 3–8 that come alive when you scan them with your phone. Instant download, no app.">
<link rel="canonical" href="{SITE}/shop/"><link rel="icon" href="../brand/icon-32.png" type="image/png" sizes="32x32">
<style>{css}
.pgrid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:22px;margin:30px 0 60px}}
.pc{{background:#fff;border-radius:28px;box-shadow:0 20px 44px rgba(28,37,65,.14),0 2px 6px rgba(28,37,65,.06);overflow:hidden;display:flex;flex-direction:column;text-align:center}}
.sh-top{{padding:22px 18px 16px}}
.pc h3{{font-size:26px;line-height:1.1}} .pc h3 a{{text-decoration:none;color:var(--ink)}}
.sh-top p{{margin:8px 0 0;font-size:14px;line-height:1.35;color:var(--muted)}}
.pimg{{display:block}}
.pimg img{{width:100%;height:auto;aspect-ratio:1/1;display:block}}
.pk{{font-size:13px;font-weight:700;color:var(--muted);margin:12px 14px 12px}}
.sh-btns{{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid #E3E8F2;margin-top:auto}}
.sh-btns a{{padding:16px 8px 15px;font-size:18px;font-weight:700;text-decoration:none;color:var(--ink)}}
.sh-btns a+a{{border-left:1px solid #E3E8F2}}
.sh-btns a.buy{{color:#E5432A}}
.sh-btns a:hover,.sh-btns a:focus-visible{{background:#F3F7FF}}
.grp{{padding:34px 0 0}} .grp h2{{font-size:34px}} .glead{{color:var(--muted);margin:6px 0 0;max-width:640px}}
.jump{{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:22px 0 0}} .jump a{{background:#fff;border:2px solid var(--ink);border-radius:30px;padding:8px 16px 6px;font-weight:700;text-decoration:none}}
</style></head><body>
<header><div class="wrap nav"><a href="../"><img src="../brand/lockup-ink.png" alt="MaryMarii" width="186" height="56"></a>
<nav><a href="../#how">How it works</a><a href="../#free">Free page</a></nav></div></header>
<main class="wrap"><div style="text-align:center;padding:40px 0 0"><h1>Printable pages that come alive</h1>
<p class="lead" style="margin:12px auto 0;max-width:640px">Paper first, then 30 seconds of magic. Your child draws, traces and colors; then a quick scan makes their drawing move. Instant download · no app · no account · print as often as you like.</p>
<nav class="jump"><a href="#school">✏️ Ready for school</a><a href="#busy">❄️ Busy & screen-light</a><a href="#feelings">💛 Big feelings</a><a href="#kindness">🤝 Kindness</a><a href="#holidays">🎄 Christmas</a></nav></div>
{cards}<div style="height:60px"></div></main>
<footer><div class="wrap"><span>© 2026 MaryMariiArt · Blissena OÜ, Estonia</span><span>Checkout and file delivery are provided by Payhip (payments by Stripe or PayPal).</span><span class="legal"><a href="../privacy/">Privacy policy</a> · <a href="../terms/">Terms of sale</a> · <a href="../contact/">Contact</a></span></div></footer>
<script src="https://payhip.com/payhip.js" async></script>
<script>
document.addEventListener('click',function(e){{var a=e.target.closest&&e.target.closest('a.buy');if(!a||!window.goatcounter||!window.goatcounter.count)return;window.goatcounter.count({{path:'buy-shop/'+(a.dataset.product||''),title:'Buy click (shop overview)',event:true}});}});
</script>
<script data-goatcounter="https://marymarii.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
<script src="../consent.js" defer></script>
</body></html>
"""

if __name__ == "__main__":
    slugs = sys.argv[1:] or list(PRODUCTS)
    for s in slugs:
        os.makedirs(f"shop/{s}", exist_ok=True)
        open(f"shop/{s}/index.html", "w").write(page(s, PRODUCTS[s]))
        print("built shop/%s/index.html" % s)
    open("shop/index.html", "w").write(overview()); print("built shop/index.html")
    urls = [SITE + "/", SITE + "/shop/"] + [f"{SITE}/shop/{k}/" for k in PRODUCTS] + [SITE + "/teachers/"]
    open("sitemap.xml", "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + "".join(f"<url><loc>{u}</loc></url>" for u in urls) + "</urlset>\n")
    L = ["# MaryMarii", "", "> Printable activity pages for kids ages 3–8 (dot-to-dot, letter and number tracing, Christmas games) that come alive in augmented reality: a grown-up scans the QR code on the colored page with a normal phone camera and the child's own drawing moves on screen. No app, no account; nothing is uploaded. Instant PDF download (A4 + US Letter), print at home. Sold by MaryMariiArt (Blissena OÜ, Estonia).", "",
         "Good gift for: parents, grandparents, teachers and homeschoolers looking for an inexpensive, screen-light hands-on activity, a Christmas Eve box filler or a stocking stuffer.", "", "## Products", ""]
    for k, p in PRODUCTS.items():
        lo, hi = ages(p)
        L.append(f"- [{p['name']}]({SITE}/shop/{k}/): €{p['price']}, ages {lo}–{hi}. {p['desc']}")
    L += ["", "## Free", "", f"- [Free sample pages]({SITE}/#free): try the magic before buying", f"- [Printable gift cards]({SITE}/free/MaryMarii-gift-cards-A4.pdf): to give a digital pack as a present", "",
          "## How it works", "", "1. Print a page and let the child connect the dots / trace and color it.", "2. A grown-up scans the QR code on the page with the phone camera; the magic camera opens in the browser (iPhone and Android).", "3. Point the phone at the page: the drawing comes alive in the child's own colors.", "",
          "Also on Etsy: https://marymariiart.etsy.com · Contact: info@marymarii.com"]
    open("llms.txt", "w").write("\n".join(L) + "\n")
    print("built sitemap.xml, llms.txt")
