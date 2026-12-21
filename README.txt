============================================================
 COA Lab #3 Project
 Creating Your Own Library + 1-Bit ALU Implementation
 Muhammad Muzamil Qamar | FA23-BCS-287 | Section C
 COMSATS University Islamabad, Vehari Campus
 Submitted To: Sir Uzair Khan | Submission Date: 21 December 2026
============================================================

ASSIGNED TOPIC (Section C list)
Lab # 3: Task 1: Creating your own library: Step-by-Step Practice
         Lab Task 1: ALU implementation using your own library components

REAL-WORLD PROBLEM
Smart Machine Safety Controller for small factories / workshops.
Machines are often started even when the safety guard is open or the
operator is not ready, causing serious injuries. The Lab #3 1-bit ALU
works as the decision unit of the safety controller:
  In1 = Safety Guard Closed, In2 = Operator Ready,
  C_in = Supervisor / Light Curtain Clear
  Mode 00 AND  = Safe-to-Run check
  Mode 01 OR   = Any safety sensor active?
  Mode 10 NAND = Danger alarm (safety incomplete)
  Mode 11 ADD  = Count of active safety sensors (0-3)

PROJECT TYPE
Full-stack project in any language, with frontend AND backend.
  Frontend : HTML + CSS + JavaScript   (frontend folder)
  Backend  : Python REST API           (backend folder)
  Database : SQLite                    (backend/history.db, auto-created)
  Hardware : VHDL files for Quartus / FPGA (vhdl-alu, vhdl-prelab-circuit1)

HOW TO RUN (Windows / any computer)
1. Install Python 3 from python.org (tick "Add Python to PATH").
2. Double-click RUN-PROJECT.bat
   OR open CMD in this folder and run:  python backend\server.py
3. Open browser:  http://localhost:8000
No pip install is needed. Backend uses only Python standard library.

WHAT TO DEMO IN CLASS (2 minutes)
1. Show "Backend Connected" green status at the top.
2. Safety Controller: Guard Closed=1, Operator Ready=1, mode AND
   -> MACHINE ALLOWED TO RUN. Then Guard Closed=0 -> MACHINE BLOCKED,
   and mode NAND -> DANGER ALARM. Mode ADD shows safety count 0-3.
3. Press "Run All Tests on Backend" -> ALU 32/32, Pre-Lab 16/16 PASS.
4. Show Pre-Lab circuit: a=0, b=0, c=1, d=1 -> x=1, y=0.
5. Show Truth Table (32 rows) and Calculation History (saved in database).
6. Show VHDL Code tab: my_components.vhd (own library) and alu1bit.vhd (wrapper).

FOLDER STRUCTURE
frontend/               index.html, styles.css, app.js
backend/                server.py (API + database), alu_logic.py (components)
vhdl-alu/               andgate, orgate, nandgate, halfadder, fulladder,
                        mux4to1, my_components, alu1bit, alu1bit_tb
vhdl-prelab-circuit1/   myinverter, nand_2, nand_3, my_components,
                        circuit1, circuit1_tb
Report (Word + PDF)     COA-Lab3-ALU-Project-Report-...docx / .pdf

QUARTUS / FPGA (if sir asks for hardware)
- Add all files of vhdl-alu in Quartus, set alu1bit as top-level entity.
- Pins: S1=PIN_AB27, S0=PIN_AD27, C_in=PIN_AC27, In2=PIN_AC28,
        In1=PIN_AB28, x=PIN_G19, y=PIN_F19
- Keep vhdl-prelab-circuit1 in a separate Quartus project
  (both projects have a package named my_components).

OPERATION TABLE
S1 S0 = 00 -> AND    x = In1 AND In2
S1 S0 = 01 -> OR     x = In1 OR In2
S1 S0 = 10 -> NAND   x = NOT (In1 AND In2)
S1 S0 = 11 -> ADD    x = full adder sum, y = C_out (always)

HOW TO RUN THROUGH VS CODE
1. ZIP ko pehle Extract karein (ZIP ke andar se run nahi hoga).
2. VS Code mein File > Open Folder > coa-lab3-alu-project folder kholein.
3. Terminal > New Terminal (Ctrl + `) kholein.
4. Command likhein:  python backend\server.py
   (Agar python kaam na kare to:  py backend\server.py)
   Ya phir keyboard par F5 dabayein - Run configuration pehle se set hai.
5. Browser mein kholein:  http://localhost:8000
6. Band karne ke liye terminal mein Ctrl + C dabayein.
NOTE: index.html ko Live Server se mat kholein, us se sirf frontend
chalega aur Backend Connected nahi aayega. Backend server khud
frontend ko serve karta hai, is liye hamesha localhost:8000 kholein.
