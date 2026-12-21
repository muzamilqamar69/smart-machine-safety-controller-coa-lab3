"""
COA Lab #3 - Backend logic
Creating your own library + 1-bit ALU implementation
Muhammad Muzamil Qamar | FA23-BCS-287 | Section C

This module is the Python version of the same library components
that are written in VHDL in the vhdl-alu folder:
    orgate, andgate, nandgate, halfadder, fulladder, mux4to1
The 1-bit ALU is built only by connecting these components,
exactly like the VHDL wrapper file (alu1bit.vhd) does.
"""


# ---------- Own library components (same as VHDL entities) ----------

def andgate(a, b):
    """AND gate: y = a AND b"""
    return a & b


def orgate(a, b):
    """OR gate: y = a OR b"""
    return a | b


def nandgate(a, b):
    """NAND gate: y = NOT (a AND b)"""
    return 1 - (a & b)


def halfadder(a, b):
    """Half adder: sum = a XOR b, carry = a AND b"""
    return {"sum": a ^ b, "carry": a & b}


def fulladder(a, b, cin):
    """Full adder built from two half adders and one OR gate,
    exactly like fulladder.vhd (structural style)."""
    ha1 = halfadder(a, b)          # sum = s1, carry = c1
    ha2 = halfadder(ha1["sum"], cin)  # sum = final sum, carry = c2
    cout = orgate(ha1["carry"], ha2["carry"])
    return {"sum": ha2["sum"], "cout": cout,
            "s1": ha1["sum"], "c1": ha1["carry"], "c2": ha2["carry"]}


def mux4to1(d0, d1, d2, d3, s1, s0):
    """4-to-1 multiplexer. Selector S1 S0 chooses one input."""
    inputs = [d0, d1, d2, d3]
    return inputs[(s1 << 1) | s0]


OPERATIONS = {
    "00": "AND",
    "01": "OR",
    "10": "NAND",
    "11": "ADD",
}


def alu1bit(in1, in2, c_in, s1, s0):
    """1-bit ALU wrapper: all four operations run in parallel,
    the MUX selects which result goes to the output x.
    y is always the full adder carry-out (C_out)."""
    s_and = andgate(in1, in2)
    s_or = orgate(in1, in2)
    s_nand = nandgate(in1, in2)
    fa = fulladder(in1, in2, c_in)
    result = mux4to1(s_and, s_or, s_nand, fa["sum"], s1, s0)
    selector = f"{s1}{s0}"
    return {
        "inputs": {"in1": in1, "in2": in2, "c_in": c_in, "s1": s1, "s0": s0},
        "selector": selector,
        "operation": OPERATIONS[selector],
        "components": {
            "andgate": s_and,
            "orgate": s_or,
            "nandgate": s_nand,
            "halfadder": halfadder(in1, in2),
            "fulladder": fa,
            "mux4to1": {"d0_and": s_and, "d1_or": s_or,
                        "d2_nand": s_nand, "d3_sum": fa["sum"],
                        "selected": selector, "output": result},
        },
        "result_x": result,
        "c_out_y": fa["cout"],
    }


def prelab_circuit(a, b, c, d):
    """Pre-Lab circuit1: x = NOT(a AND b), y = NOT((NOT b) AND c AND d)
    Built from myinverter, nand_2 and nand_3 library components."""
    w = 1 - b                       # myinverter
    x = 1 - (a & b)                 # nand_2
    y = 1 - (w & c & d)             # nand_3
    return {
        "inputs": {"a": a, "b": b, "c": c, "d": d},
        "components": {"myinverter_w": w, "nand_2_x": x, "nand_3_y": y},
        "x": x,
        "y": y,
    }


def truth_table():
    """All 32 combinations of the 1-bit ALU (In1, In2, C_in, S1, S0)."""
    rows = []
    for in1 in (0, 1):
        for in2 in (0, 1):
            for c_in in (0, 1):
                for s1 in (0, 1):
                    for s0 in (0, 1):
                        r = alu1bit(in1, in2, c_in, s1, s0)
                        rows.append({
                            "in1": in1, "in2": in2, "c_in": c_in,
                            "s1": s1, "s0": s0,
                            "operation": r["operation"],
                            "result_x": r["result_x"],
                            "c_out_y": r["c_out_y"],
                        })
    return rows


def run_all_tests():
    """Verify the ALU against independent expected values.
    2 x 2 x 2 x 4 = 32 combinations."""
    passed, failed = 0, []
    for in1 in (0, 1):
        for in2 in (0, 1):
            for c_in in (0, 1):
                for sel in range(4):
                    s1, s0 = (sel >> 1) & 1, sel & 1
                    r = alu1bit(in1, in2, c_in, s1, s0)
                    expected_x = [in1 & in2, in1 | in2,
                                  1 - (in1 & in2),
                                  (in1 + in2 + c_in) % 2][sel]
                    expected_y = 1 if in1 + in2 + c_in >= 2 else 0
                    if r["result_x"] == expected_x and r["c_out_y"] == expected_y:
                        passed += 1
                    else:
                        failed.append({"in1": in1, "in2": in2, "c_in": c_in,
                                       "selector": f"{s1}{s0}",
                                       "got": [r["result_x"], r["c_out_y"]],
                                       "expected": [expected_x, expected_y]})
    # Pre-lab circuit: all 16 combinations
    prelab_passed = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                for d in (0, 1):
                    r = prelab_circuit(a, b, c, d)
                    if r["x"] == 1 - (a & b) and r["y"] == 1 - ((1 - b) & c & d):
                        prelab_passed += 1
    return {
        "alu_total": 32, "alu_passed": passed, "alu_failed": failed,
        "prelab_total": 16, "prelab_passed": prelab_passed,
        "all_passed": passed == 32 and prelab_passed == 16,
    }


COMPONENTS_INFO = [
    {"name": "andgate", "file": "andgate.vhd", "equation": "y = a AND b",
     "purpose": "Produces the AND result (MUX input 0)."},
    {"name": "orgate", "file": "orgate.vhd", "equation": "y = a OR b",
     "purpose": "Produces the OR result (MUX input 1) and the full adder carry."},
    {"name": "nandgate", "file": "nandgate.vhd", "equation": "y = NOT (a AND b)",
     "purpose": "Produces the NAND result (MUX input 2)."},
    {"name": "halfadder", "file": "halfadder.vhd",
     "equation": "sum = a XOR b, carry = a AND b",
     "purpose": "Basic adder without carry-in; two of these build the full adder."},
    {"name": "fulladder", "file": "fulladder.vhd",
     "equation": "sum = a XOR b XOR C_in, C_out = majority(a, b, C_in)",
     "purpose": "Produces the ADD result (MUX input 3) and C_out."},
    {"name": "mux4to1", "file": "mux4to1.vhd",
     "equation": "y = d0/d1/d2/d3 selected by S1 S0",
     "purpose": "Selects which operation result goes to output x."},
    {"name": "my_components", "file": "my_components.vhd",
     "equation": "package of component declarations",
     "purpose": "Our own library: declares all components in one package."},
    {"name": "alu1bit", "file": "alu1bit.vhd",
     "equation": "wrapper / top-level entity",
     "purpose": "Connects the library components together (port map)."},
]


def safety_controller(guard_closed, operator_ready, supervisor_clear, s1, s0):
    """Real-world application of the same 1-bit ALU:
    Smart Machine Safety Controller for small factories / workshops.

    Problem: machines are started even when the safety guard is open
    or the operator is not ready, which causes serious injuries.
    This controller checks the safety sensors before allowing the
    machine to run, using exactly the Lab #3 library components.

    Inputs (same ALU inputs, real-world meaning):
        In1  = Safety guard closed sensor
        In2  = Operator ready sensor (dead-man switch)
        C_in = Supervisor / light-curtain clear sensor
    Modes (selector S1 S0):
        00 AND  = Safe-to-Run check (guard AND operator)
        01 OR   = Any safety sensor active?
        10 NAND = Danger alarm (NOT both safe)
        11 ADD  = Count of active safety sensors (0 to 3)
    """
    r = alu1bit(guard_closed, operator_ready, supervisor_clear, s1, s0)
    count = guard_closed + operator_ready + supervisor_clear
    mode = r["operation"]
    if mode == "AND":
        status = "MACHINE ALLOWED TO RUN" if r["result_x"] else "MACHINE BLOCKED"
        message = ("Guard is closed and operator is ready. Safe to start."
                   if r["result_x"] else
                   "Guard is open or operator is not ready. Machine must not start.")
    elif mode == "OR":
        status = "AT LEAST ONE SAFETY SENSOR ACTIVE" if r["result_x"] else "NO SAFETY SENSOR ACTIVE"
        message = ("Check that BOTH guard and operator are ready before running."
                   if r["result_x"] else
                   "Neither guard nor operator is ready. Machine must not start.")
    elif mode == "NAND":
        status = "ALARM - SAFETY INCOMPLETE" if r["result_x"] else "NO ALARM - BOTH SAFE"
        message = ("Safety is incomplete. Stop the machine and close the guard."
                   if r["result_x"] else
                   "Guard closed and operator ready. No danger alarm.")
    else:  # ADD
        status = f"SAFETY SENSORS ACTIVE: {count} / 3"
        message = ("All three safety sensors are active. Fully safe."
                   if count == 3 else
                   f"Only {count} of 3 safety sensors are active.")
    r["application"] = "Smart Machine Safety Controller"
    r["sensors"] = {"guard_closed": guard_closed,
                    "operator_ready": operator_ready,
                    "supervisor_clear": supervisor_clear}
    r["safety_count"] = count
    r["machine_status"] = status
    r["message"] = message
    r["safe_to_run"] = bool(guard_closed and operator_ready)
    return r
