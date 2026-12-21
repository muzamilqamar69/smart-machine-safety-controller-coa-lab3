-- ============================================================
-- Computer Organization & Architecture Lab - Lab # 3
-- Creating your own library + 1-bit ALU implementation
-- Muhammad Muzamil Qamar | FA23-BCS-287 | Section C
-- ============================================================

library IEEE;
use IEEE.STD_LOGIC_1164.ALL;
library work;
use work.my_components.all;

entity alu1bit is
    Port ( In1  : in  STD_LOGIC;
           In2  : in  STD_LOGIC;
           C_in : in  STD_LOGIC;
           S1   : in  STD_LOGIC;
           S0   : in  STD_LOGIC;
           x    : out STD_LOGIC;   -- selected result
           y    : out STD_LOGIC);  -- C_out (always from full adder)
end alu1bit;

architecture Structural of alu1bit is
    -- internal signals: outputs of the four parallel operations
    signal s_and, s_or, s_nand, s_sum : STD_LOGIC;
    signal sel : STD_LOGIC_VECTOR (1 downto 0);
begin
    sel <= S1 & S0;   -- combine the two select switches into one 2-bit bus

    U1 : andgate  port map (a => In1, b => In2, y => s_and);
    U2 : orgate   port map (a => In1, b => In2, y => s_or);
    U3 : nandgate port map (a => In1, b => In2, y => s_nand);
    U4 : fulladder port map (a => In1, b => In2, cin => C_in,
                             sum => s_sum, cout => y);
    U5 : mux4to1  port map (d0 => s_and, d1 => s_or, d2 => s_nand,
                            d3 => s_sum, sel => sel, y => x);
end Structural;
