-- ============================================================
-- Computer Organization & Architecture Lab - Lab # 3
-- Creating your own library + 1-bit ALU implementation
-- Muhammad Muzamil Qamar | FA23-BCS-287 | Section C
-- ============================================================

library IEEE;
use IEEE.STD_LOGIC_1164.ALL;
use work.my_components.all;   -- declaring our own library

entity circuit1 is
    Port ( a, b, c, d : in  STD_LOGIC;
           x, y       : out STD_LOGIC);
end circuit1;

architecture struct of circuit1 is
    signal w : STD_LOGIC;   -- output of the inverter (NOT b)
begin
    -- x = NOT (a AND b)
    -- y = NOT ((NOT b) AND c AND d)
    U1 : myinverter PORT MAP (inv_in => b, inv_out => w);
    U2 : nand_2 PORT MAP (nand2_in1 => a,
                          nand2_in2 => b,
                          nand2_out => x);
    U3 : nand_3 PORT MAP (w, c, d, y);   -- positional mapping
end struct;
