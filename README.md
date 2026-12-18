# Elite, где ничего не делаешь

## В браузере

[Запустить игру](https://nevermarine.github.io/advent-game/) — без установки и скачивания.

## Без интернета

Скачай [quiet-orbit.html](https://github.com/nevermarine/advent-game/raw/refs/heads/main/quiet-orbit.html) и открой файл в браузере двойным щелчком. Остальные файлы не нужны.

## Из исходников

В папке с `index.html` запусти локальный сервер на Python 3:

```sh
python3 -m http.server 5173 --bind 127.0.0.1
```

В Windows вместо `python3` можно использовать `py -3`.

Открой [http://127.0.0.1:5173/](http://127.0.0.1:5173/). Чтобы остановить сервер, нажми `Ctrl+C` в терминале.
