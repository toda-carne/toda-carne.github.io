BNAM=$(basename "$1")
FNAM="${BNAM%.*}"
FOUT=./$FNAM.md

pandoc -f odt -t markdown -o $FOUT $1
sed -i 's/\[\]{#anchor-[[:digit:]]*}//g' $FOUT
sed -i 's/^### /\nINICIO_SCRIPT\n### /' $FOUT
mkdir scripts
mv $FOUT scripts
cd scripts
csplit -z $FOUT '/INICIO_SCRIPT/' '{*}'
sed -i 's/^INICIO_SCRIPT//' xx*
ls xx* > all_files
awk '{print "mv "$1" "$1".md"}' all_files > rename.sh
rm all_files
bash rename.sh
rm rename.sh
