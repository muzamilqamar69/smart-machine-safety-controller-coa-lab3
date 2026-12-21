-- ============================================================
-- Computer Organization & Architecture Lab - Lab # 3
-- Creating your own library + 1-bit ALU implementation
-- Muhammad Muzamil Qamar | FA23-BCS-287 | Section C
-- ============================================================

library IEEE;
use IEEE.STD_LOGIC_1164.ALL;

entity nand_3 is
    Port ( nand3_in1 : in  STD_LOGIC;
           nand3_in2 : in  STD_LOGIC;
           nand3_in3 : in  STD_LOGIC;
           nand3_out : out STD_LOGIC);
end nand_3;

architecture bhv of nand_3 is
begin
    nand3_out <= NOT (nand3_in1 AND nand3_in2 AND nand3_in3);
end bhv;
