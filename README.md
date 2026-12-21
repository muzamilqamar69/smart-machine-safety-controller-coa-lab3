# Smart Machine Safety Controller — COA Lab #3

**Computer Organization & Architecture Lab — Lab #3**
Creating your own VHDL library and implementing a 1-bit ALU using library components.

**Muhammad Muzamil Qamar** · FA23-BCS-287 · Section C
Department of Computer Science, COMSATS University Islamabad, Vehari Campus
Submitted to: Sir Uzair Khan · 21 December 2026

## The Real-World Problem

In small factories, a cutting machine is often started even when its safety
guard is open or the operator is not ready — a major cause of serious hand
injuries. This project applies the Lab #3 concept to that problem: the 1-bit
ALU works as the decision-making unit of a **Smart Machine Safety Controller**
that checks the safety sensors first and only then allows the machine to run.

## Inputs, Outputs and Modes

| Signal | Meaning | FPGA Pin |
|---|---|---|
| In1 | Safety guard closed | PIN_AB28 |
| In2 | Operator ready | PIN_AC28 |
| C_in | Light curtain clear | PIN_AC27 |
| S1, S0 | Mode select | PIN_AB27, PIN_AD27 |
| x | Selected result / decision | PIN_G19 |
| y | Full adder carry-out (C_out) | PIN_F19 |

| S1 S0 | Operation | Safety meaning |
|---|---|---|
| 00 | AND | Safe-to-Run — machine allowed only when guard closed **and** operator ready |
| 01 | OR | Sensor Check — at least one main sensor active |
| 10 | NAND | Danger Alarm — safe condition incomplete |
| 11 | ADD | Safety Count — how many of the three sensors are active (0–3) |

Output **y** is always the full adder carry-out, in every mode.

## Library Components

All components are declared in the personal library package
`vhdl-alu/my_components.vhd` and implemented in separate files:
`andgate`, `orgate`, `nandgate`, `halfadder`, `fulladder`, `mux4to1`.
`alu1bit.vhd` connects them structurally, and `alu1bit_tb.vhd` is the
testbench. The `vhdl-prelab-circuit1/` folder contains the pre-lab circuit.

## Project Structure

```
frontend/               Interactive machine-safety demo (HTML/CSS/JS)
backend/                Python API + SQLite history (alu_logic.py mirrors the VHDL)
vhdl-alu/               Own library + 1-bit ALU + testbench (Quartus/FPGA)
vhdl-prelab-circuit1/   Pre-lab circuit VHDL
```

The frontend shows the live machine scene, sensor/mode switches, component
cards, all `.vhd` files with a code viewer, and the testbench waveform
(0–80 ns). The backend calculates every result and saves it in SQLite.

## How to Run

```bat
py backend\server.py
```

Then open http://localhost:8000 in the browser. No package installation is
needed — the backend uses only the Python standard library.

## Verification

- ALU: all 32 input/mode combinations — **32/32 passed**
- Pre-lab circuit: all 16 combinations — **16/16 passed**
- Waveform: both testbench input sets verified at every 10 ns step
