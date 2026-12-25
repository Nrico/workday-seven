# Workday Seven

Shut the office door, press start and copy the coach. Seven minutes later you're back at your desk.

It's a guided workout for a private office. All it uses is a wall, a heavy desk and the floor, so there's no equipment and no gym.

### [Start the workout](https://nrico.github.io/workday-seven/)

[![The opening screen: "Shut the door. Back in 7." beside a figure in a work shirt, headband and running shoes, in front of a door with a "Back in 7" sign](images/workday-seven.webp)](https://nrico.github.io/workday-seven/)

## Pick your pace

| | Moves | What it's like |
|---|---|---|
| **One minute** | 3 | A first taste: marching, half squats and wall pushups |
| **Gentle** | 7 | Slow and quiet, standing the whole time |
| **On your feet** | 12 | A real workout with no floor moves and no jumping |
| **Full** | 12 | Pushups, planks, squats and jumping jacks |

The two 12-move versions run for 25 seconds of movement and 10 of rest, which makes exactly seven minutes. A setting gives you 30-second moves instead, for eight. In Full, a button swaps any move for its easier version while you're doing it.

The screen is orange while you move and grey while you rest, so you can follow it from across the room. During each rest, the coach shows you the next move.

## Coming back

- It remembers your pace, so the next workout starts with one press.
- Your week shows which workdays you've moved.
- If you stop partway, you can pick it up where you left off.
- It can put a weekday reminder in your calendar.
- There's a "Back in 7 minutes" sign to print for your door.

## Where the moves come from

Full follows the [seven-minute circuit](https://www.amssm.org/coachs-corner:-the-7minute-workout-va-29.html) that Brett Klika and Chris Jordan published in 2013. The original uses a chair for step-ups and dips. Office chairs roll, so skater steps and desk pushups replace them.

> [!NOTE]
> It's a timer with a coach, not medical advice. Stop if something hurts or you feel dizzy. If you have high blood pressure, heart disease, an injury or are pregnant, ask a professional which moves suit you.

## Good to know

- Your history stays in your browser, and there's no account. You can save it to a file and open it on another computer.
- The voice comes from your own device. You can switch to beeps only, or silence.
- It's one HTML file. Download [docs/index.html](docs/index.html) and it works offline, with a plainer typeface. Online, the typeface comes from Google Fonts.

## Changing it

The parts are in `src/`: the page, its styles, the coach (`figure.js`) and the workout (`app.js`). `python3 build.py` puts them together into `docs/index.html`. The coach is a jointed figure, and each move is a short list of poses.

## License

[MIT](LICENSE)
